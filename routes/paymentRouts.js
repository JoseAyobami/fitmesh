const express = require('express');
const { createSinglePayment } = require('../services/paymentService');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

/**
 * @route   POST /api/payments/single
 * @desc    Create a single payment request (generates virtual account)
 * @access  Protected
 * 
 * Request Body:
 * {
 *   "amount": 12200,                    // Amount in kobo (₦122.00)
 *   "description": "Monthly Membership", // Payment description
 *   "expiresIn": 30,                    // Virtual account expiry in minutes
 *   "skipMessaging": false,             // Skip SMS/Email notifications
 *   "customer": {
 *     "customerRef": "2348012345678",   // Phone number (234 format)
 *     "firstname": "John",
 *     "surname": "Doe",
 *     "email": "john@example.com"
 *   }
 * }
 */
router.post('/single', protect, async (req, res) => {
  const { amount, description, expiresIn, skipMessaging, customer } = req.body;

  // Validate required fields
  if (!amount || !customer?.customerRef) {
    return res.status(400).json({
      success: false,
      message: 'Amount and customer reference are required'
    });
  }

  try {
    const paymentResponse = await createSinglePayment(
      {
        amount,
        description: description || 'FitMesh Gym Payment',
        expiresIn: expiresIn || 30
      },
      {
        customerRef: customer.customerRef,
        firstname: customer.firstname || '',
        surname: customer.surname || '',
        email: customer.email || '',
        mobileNo: customer.mobileNo || customer.customerRef
      },
      skipMessaging || false
    );

    res.status(200).json(paymentResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Payment request failed',
      error: error
    });
  }
});

/**
 * @route   POST /api/payments/daily-pass
 * @desc    Quick endpoint for daily gym pass payment
 * @access  Protected
 */
router.post('/daily-pass', protect, async (req, res) => {
  const { customer } = req.body;
  const DAILY_PASS_AMOUNT = 200000; // ₦2,000 in kobo

  if (!customer?.customerRef) {
    return res.status(400).json({
      success: false,
      message: 'Customer reference is required'
    });
  }

  try {
    const paymentResponse = await createSinglePayment(
      {
        amount: DAILY_PASS_AMOUNT,
        description: 'FitMesh Daily Gym Pass',
        expiresIn: 30
      },
      customer,
      false
    );

    res.status(200).json(paymentResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Payment request failed',
      error: error
    });
  }
});

/**
 * @route   POST /api/payments/class-package
 * @desc    Payment for fitness class packages
 * @access  Protected
 */
router.post('/class-package', protect, async (req, res) => {
  const { customer, packageType } = req.body;

  const PACKAGE_PRICES = {
    yoga: 500000,      // ₦5,000
    spinning: 400000,  // ₦4,000
    aerobics: 350000,  // ₦3,500
    hiit: 450000       // ₦4,500
  };

  if (!customer?.customerRef || !packageType) {
    return res.status(400).json({
      success: false,
      message: 'Customer reference and package type are required'
    });
  }

  const amount = PACKAGE_PRICES[packageType.toLowerCase()];
  if (!amount) {
    return res.status(400).json({
      success: false,
      message: 'Invalid package type. Available: yoga, spinning, aerobics, hiit'
    });
  }

  try {
    const paymentResponse = await createSinglePayment(
      {
        amount,
        description: `FitMesh ${packageType.charAt(0).toUpperCase() + packageType.slice(1)} Class Package`,
        expiresIn: 30
      },
      customer,
      false
    );

    res.status(200).json(paymentResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Payment request failed',
      error: error
    });
  }
});

/**
 * @route   POST /api/payments/personal-training
 * @desc    Payment for personal training sessions
 * @access  Protected
 */
router.post('/personal-training', protect, async (req, res) => {
  const { customer, sessions } = req.body;
  const PRICE_PER_SESSION = 1000000; // ₦10,000 per session

  if (!customer?.customerRef) {
    return res.status(400).json({
      success: false,
      message: 'Customer reference is required'
    });
  }

  const numSessions = sessions || 1;
  const amount = PRICE_PER_SESSION * numSessions;

  try {
    const paymentResponse = await createSinglePayment(
      {
        amount,
        description: `FitMesh Personal Training (${numSessions} session${numSessions > 1 ? 's' : ''})`,
        expiresIn: 30
      },
      customer,
      false
    );

    res.status(200).json(paymentResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Payment request failed',
      error: error
    });
  }
});

module.exports = router;