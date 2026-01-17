const express = require('express');
const { createSubscription, cancelSubscription } = require('../services/paymentService');
const { formatDateForPWA } = require('../utils/cryptoUtils');
const { protect } = require('../middlewares/authMiddleware');
const Subscription = require('../models/subscriptionModel');

const router = express.Router();

// Membership plan pricing (in kobo)
const MEMBERSHIP_PLANS = {
  basic: {
    monthly: 2900000,    // ₦29,000
    quarterly: 7500000,  // ₦75,000 (save ₦12,000)
    yearly: 25000000     // ₦250,000 (save ₦98,000)
  },
  premium: {
    monthly: 5900000,    // ₦59,000
    quarterly: 15000000, // ₦150,000 (save ₦27,000)
    yearly: 50000000     // ₦500,000 (save ₦208,000)
  },
  elite: {
    monthly: 9900000,    // ₦99,000
    quarterly: 25000000, // ₦250,000 (save ₦47,000)
    yearly: 85000000     // ₦850,000 (save ₦338,000)
  }
};

/**
 * @route   POST /api/subscriptions/create
 * @desc    Create a subscription (recurring payment mandate)
 * @access  Protected
 * 
 * Request Body:
 * {
 *   "plan": "premium",                  // basic, premium, elite
 *   "frequency": "monthly",             // daily, weekly, monthly
 *   "startDate": "2026-02-01",          // Start date (optional, defaults to tomorrow)
 *   "endDate": "2027-02-01",            // End date (optional, defaults to 1 year)
 *   "customer": {
 *     "customerRef": "2348012345678",   // Phone number (234 format)
 *     "accountNumber": "1234567890",    // Bank account number
 *     "bankCode": "058",                // CBN bank code
 *     "firstname": "John",
 *     "surname": "Doe",
 *     "email": "john@example.com"
 *   }
 * }
 */
router.post('/create', protect, async (req, res) => {
  const { plan, frequency, startDate, endDate, customer } = req.body;

  // Validate required fields
  if (!plan || !customer?.customerRef || !customer?.accountNumber || !customer?.bankCode) {
    return res.status(400).json({
      success: false,
      message: 'Plan, customer reference, account number, and bank code are required'
    });
  }

  // Validate plan
  const planLower = plan.toLowerCase();
  if (!MEMBERSHIP_PLANS[planLower]) {
    return res.status(400).json({
      success: false,
      message: 'Invalid plan. Available plans: basic, premium, elite'
    });
  }

  // Validate frequency
  const freqLower = (frequency || 'monthly').toLowerCase();
  if (!['daily', 'weekly', 'monthly'].includes(freqLower)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid frequency. Available: daily, weekly, monthly'
    });
  }

  // Get amount based on plan and frequency
  const amount = MEMBERSHIP_PLANS[planLower][freqLower] || MEMBERSHIP_PLANS[planLower].monthly;

  // Calculate dates
  const start = startDate ? new Date(startDate) : new Date(Date.now() + 86400000); // Tomorrow
  const end = endDate ? new Date(endDate) : new Date(start.getTime() + 365 * 86400000); // 1 year from start

  try {
    const subscriptionResponse = await createSubscription(
      {
        amount,
        description: `FitMesh ${planLower.charAt(0).toUpperCase() + planLower.slice(1)} Membership (${freqLower})`,
        frequency: freqLower,
        startDate: formatDateForPWA(start),
        endDate: formatDateForPWA(end)
      },
      {
        customerRef: customer.customerRef,
        accountNumber: customer.accountNumber,
        bankCode: customer.bankCode,
        firstname: customer.firstname || '',
        surname: customer.surname || '',
        email: customer.email || '',
        mobileNo: customer.mobileNo || customer.customerRef
      }
    );

    // Store subscription in database
    if (subscriptionResponse.success) {
      await Subscription.create({
        userId: req.user.id,
        transactionRef: subscriptionResponse.transactionRef,
        amount,
        status: 'pending',
        startDate: start,
        endDate: end,
        frequency: freqLower
      });
    }

    res.status(200).json(subscriptionResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Subscription request failed',
      error: error
    });
  }
});

/**
 * @route   POST /api/subscriptions/cancel
 * @desc    Cancel an active subscription
 * @access  Protected
 * 
 * Request Body:
 * {
 *   "subscriptionId": 1,              // Subscription ID from database
 *   "paymentId": "17224",             // Payment ID from OnePipe
 *   "customer": {
 *     "customerRef": "2348012345678"
 *   }
 * }
 */
router.post('/cancel', protect, async (req, res) => {
  const { subscriptionId, paymentId, customer } = req.body;

  if (!subscriptionId || !paymentId || !customer?.customerRef) {
    return res.status(400).json({
      success: false,
      message: 'Subscription ID, payment ID, and customer reference are required'
    });
  }

  try {
    // Find subscription in database
    const subscription = await Subscription.findByPk(subscriptionId);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    // Check ownership
    if (subscription.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this subscription'
      });
    }

    const cancellationResponse = await cancelSubscription(
      subscription.transactionRef,
      customer,
      paymentId
    );

    // Update subscription status
    if (cancellationResponse.success) {
      subscription.status = 'cancelled';
      await subscription.save();
    }

    res.status(200).json(cancellationResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Cancel subscription failed',
      error: error
    });
  }
});

/**
 * @route   GET /api/subscriptions/my-subscriptions
 * @desc    Get all subscriptions for the logged-in user
 * @access  Protected
 */
router.get('/my-subscriptions', protect, async (req, res) => {
  try {
    const subscriptions = await Subscription.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscriptions',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/subscriptions/plans
 * @desc    Get available membership plans and pricing
 * @access  Public
 */
router.get('/plans', (req, res) => {
  const plans = Object.entries(MEMBERSHIP_PLANS).map(([name, pricing]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    pricing: {
      monthly: { amount: pricing.monthly, display: `₦${(pricing.monthly / 100).toLocaleString()}` },
      quarterly: { amount: pricing.quarterly, display: `₦${(pricing.quarterly / 100).toLocaleString()}` },
      yearly: { amount: pricing.yearly, display: `₦${(pricing.yearly / 100).toLocaleString()}` }
    }
  }));

  res.status(200).json({
    success: true,
    plans
  });
});

module.exports = router;