const express = require('express');
const { verifyWebhookSignature } = require('../utils/cryptoUtils');
const Subscription = require('../models/subscriptionModel');
const User = require('../models/userModel');

const router = express.Router();

// Raw body parser for webhook signature verification
router.use(express.raw({ type: 'application/json' }));

/**
 * @route   POST /api/webhooks
 * @desc    Handle OnePipe PWA payment notifications
 * @access  Public (verified via signature)
 * 
 * This endpoint receives:
 * - Single payment confirmations
 * - Subscription activation notifications
 * - Subscription payment notifications
 * - Failed payment notifications
 */
router.post('/', async (req, res) => {
  const receivedSignature = req.headers['signature'];
  
  // Parse the raw body
  let payload;
  try {
    payload = typeof req.body === 'string' ? JSON.parse(req.body) : 
              Buffer.isBuffer(req.body) ? JSON.parse(req.body.toString()) : req.body;
  } catch (parseError) {
    console.error('Webhook payload parse error:', parseError);
    return res.status(400).json({ message: 'Invalid payload format' });
  }

  // Verify signature
  const secretKey = process.env.PWA_SECRET_KEY;
  if (secretKey && receivedSignature) {
    const isValid = verifyWebhookSignature(payload, receivedSignature, secretKey);
    if (!isValid) {
      console.warn('Invalid webhook signature received');
      return res.status(400).json({ message: 'Invalid signature' });
    }
  }

  try {
    const { request_type, details } = payload;
    
    console.log('Webhook received:', {
      type: request_type,
      transactionRef: details?.transaction_ref,
      status: details?.status
    });

    // Handle different notification types
    if (request_type === 'transaction_notification') {
      await handleTransactionNotification(details);
    }

    res.status(200).json({ 
      message: 'Webhook processed successfully',
      received: true
    });
  } catch (error) {
    console.error('Webhook processing error:', error.message);
    res.status(500).json({ 
      message: 'Webhook processing failed', 
      error: error.message 
    });
  }
});

/**
 * Handle transaction notification from OnePipe
 * @param {object} details - Transaction details from webhook
 */
async function handleTransactionNotification(details) {
  const { meta, status, transaction_ref, transaction_type, amount } = details;
  
  if (!meta) {
    console.log('No meta information in webhook');
    return;
  }

  const paymentType = meta.type;
  const paymentId = meta.payment_id;

  console.log(`Processing ${paymentType} payment - Status: ${status}`);

  // Handle subscription payments
  if (paymentType === 'subscription') {
    await handleSubscriptionNotification(details, meta);
  }
  
  // Handle single payments
  if (paymentType === 'single_payment') {
    await handleSinglePaymentNotification(details);
  }
}

/**
 * Handle subscription-related notifications
 * @param {object} details - Transaction details
 * @param {object} meta - Meta information
 */
async function handleSubscriptionNotification(details, meta) {
  const { status, transaction_ref, customer_ref, amount } = details;
  const { 
    subscription_status, 
    repeat_start_date, 
    repeat_end_date, 
    repeat_frequency,
    payment_id,
    event_type
  } = meta;

  // Find existing subscription or create new one
  let subscription = await Subscription.findOne({ 
    where: { transactionRef: transaction_ref } 
  });

  if (status === 'Successful') {
    if (subscription) {
      // Update existing subscription
      subscription.status = subscription_status || 'active';
      subscription.paymentId = payment_id;
      await subscription.save();
      console.log(`Subscription ${transaction_ref} activated`);
    } else {
      // This might be a new subscription from first payment
      // Find user by customer_ref (phone number)
      const user = await User.findOne({ 
        where: { email: details.customer_email } 
      });

      if (user) {
        subscription = await Subscription.create({
          transactionRef: transaction_ref,
          userId: user.id,
          amount: amount,
          startDate: parseOnePipeDate(repeat_start_date) || new Date(),
          endDate: parseOnePipeDate(repeat_end_date) || new Date(Date.now() + 365 * 86400000),
          frequency: repeat_frequency || 'monthly',
          status: subscription_status || 'active',
          paymentId: payment_id
        });
        console.log(`New subscription created: ${transaction_ref}`);
      }
    }
  } else if (status === 'Failed') {
    if (subscription) {
      subscription.status = 'payment_failed';
      await subscription.save();
      console.log(`Subscription payment failed: ${transaction_ref}`);
    }
  }

  // Handle cancellation event
  if (event_type === 'cancelled' || subscription_status === 'cancelled') {
    if (subscription) {
      subscription.status = 'cancelled';
      await subscription.save();
      console.log(`Subscription cancelled: ${transaction_ref}`);
    }
  }
}

/**
 * Handle single payment notifications
 * @param {object} details - Transaction details
 */
async function handleSinglePaymentNotification(details) {
  const { status, transaction_ref, amount, customer_email } = details;

  if (status === 'Successful') {
    console.log(`Single payment successful: ${transaction_ref}, Amount: ${amount}`);
    
    // Here you can:
    // - Grant gym access
    // - Activate class package
    // - Update membership status
    // - Send confirmation email
    
    // Example: Update user's access based on payment
    // const user = await User.findOne({ where: { email: customer_email } });
    // if (user) {
    //   // Grant access logic here
    // }
  } else if (status === 'Failed') {
    console.log(`Single payment failed: ${transaction_ref}`);
  }
}

/**
 * Parse OnePipe date format (yyyy-MM-dd-hh-mm-ss) to Date object
 * @param {string} dateStr - Date string in OnePipe format
 * @returns {Date|null} - Parsed Date object or null
 */
function parseOnePipeDate(dateStr) {
  if (!dateStr) return null;
  
  const parts = dateStr.split('-');
  if (parts.length >= 3) {
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1; // Months are 0-indexed
    const day = parseInt(parts[2]);
    const hour = parts[3] ? parseInt(parts[3]) : 0;
    const minute = parts[4] ? parseInt(parts[4]) : 0;
    const second = parts[5] ? parseInt(parts[5]) : 0;
    
    return new Date(year, month, day, hour, minute, second);
  }
  
  return null;
}

module.exports = router;