const axios = require('axios');
require('dotenv').config();

const {
  generateSignature,
  encryptAccountDetails,
  generateRequestRef,
  generateTransactionRef
} = require('../utils/cryptoUtils');

// OnePipe PWA API Configuration
const PWA_API_URL = process.env.PWA_API_URL || 'https://api.onepipe.io/v2/transact';
const PWA_API_KEY = process.env.PWA_API_KEY;
const PWA_SECRET_KEY = process.env.PWA_SECRET_KEY;
const PWA_BILLER_CODE = process.env.PWA_BILLER_CODE || '000019';

/**
 * Get authorization headers for OnePipe API
 * @param {string} transactionRef - Transaction reference for signature
 * @returns {object} - Headers object
 */
const getHeaders = (transactionRef) => {
  return {
    'Authorization': `Bearer ${PWA_API_KEY}`,
    'Signature': generateSignature(transactionRef, PWA_SECRET_KEY),
    'Content-Type': 'application/json'
  };
};

/**
 * Create Single Payment (Send Invoice)
 * Generates a virtual account for one-time payment collection
 * 
 * @param {object} transaction - Transaction details
 * @param {number} transaction.amount - Amount in kobo (e.g., 12200 = ₦122.00)
 * @param {string} transaction.description - Payment description
 * @param {number} transaction.expiresIn - Virtual account expiry in minutes (default: 30)
 * @param {object} customer - Customer details
 * @param {string} customer.customerRef - Customer phone number (13 digits starting with 234)
 * @param {string} customer.firstname - Customer first name
 * @param {string} customer.surname - Customer surname
 * @param {string} customer.email - Customer email
 * @param {string} customer.mobileNo - Customer mobile number
 * @param {boolean} skipMessaging - Skip SMS/Email notifications (default: false)
 * @returns {object} - OnePipe API response with virtual account details
 */
const createSinglePayment = async (transaction, customer, skipMessaging = false) => {
  const requestRef = generateRequestRef();
  const transactionRef = generateTransactionRef('PAY');

  const payload = {
    request_ref: requestRef,
    request_type: 'send invoice',
    auth: {
      type: null,
      secure: null,
      auth_provider: 'PaywithAccount'
    },
    transaction: {
      mock_mode: process.env.PWA_MODE || 'Live',
      transaction_ref: transactionRef,
      transaction_desc: transaction.description || 'Payment for FitMesh service',
      transaction_ref_parent: null,
      amount: transaction.amount,
      customer: {
        customer_ref: customer.customerRef,
        firstname: customer.firstname || '',
        surname: customer.surname || '',
        email: customer.email || '',
        mobile_no: customer.mobileNo || customer.customerRef
      },
      meta: {
        type: 'single_payment',
        expires_in: transaction.expiresIn || 30,
        skip_messaging: skipMessaging,
        biller_code: PWA_BILLER_CODE
      },
      details: {}
    }
  };

  try {
    const response = await axios.post(PWA_API_URL, payload, {
      headers: getHeaders(transactionRef)
    });

    return {
      success: true,
      transactionRef,
      requestRef,
      data: response.data
    };
  } catch (error) {
    console.error('Single Payment Error:', error.response?.data || error.message);
    throw {
      success: false,
      message: error.response?.data?.message || 'Error creating single payment',
      error: error.response?.data || error.message
    };
  }
};

/**
 * Create Subscription (Recurring Payment)
 * Sets up a recurring debit mandate on customer's bank account
 * 
 * @param {object} transaction - Transaction details
 * @param {number} transaction.amount - Amount in kobo per cycle
 * @param {string} transaction.description - Subscription description
 * @param {string} transaction.frequency - Repeat frequency: 'daily', 'weekly', 'monthly'
 * @param {string} transaction.startDate - Start date (yyyy-MM-dd-hh-mm-ss)
 * @param {string} transaction.endDate - End date (yyyy-MM-dd-hh-mm-ss)
 * @param {object} customer - Customer details
 * @param {string} customer.customerRef - Customer phone number (13 digits starting with 234)
 * @param {string} customer.accountNumber - Customer bank account number
 * @param {string} customer.bankCode - CBN bank code
 * @param {string} customer.firstname - Customer first name
 * @param {string} customer.surname - Customer surname
 * @param {string} customer.email - Customer email
 * @param {string} customer.mobileNo - Customer mobile number
 * @returns {object} - OnePipe API response with subscription details
 */
const createSubscription = async (transaction, customer) => {
  const requestRef = generateRequestRef();
  const transactionRef = generateTransactionRef('SUB');

  // Encrypt account details for auth
  const secureEncrypted = encryptAccountDetails(
    customer.accountNumber,
    customer.bankCode,
    PWA_SECRET_KEY
  );

  const payload = {
    request_ref: requestRef,
    request_type: 'send invoice',
    auth: {
      type: 'bank.account',
      secure: secureEncrypted,
      auth_provider: 'PaywithAccount'
    },
    transaction: {
      mock_mode: process.env.PWA_MODE || 'Live',
      transaction_ref: transactionRef,
      transaction_desc: transaction.description || 'FitMesh Subscription',
      transaction_ref_parent: null,
      amount: transaction.amount,
      customer: {
        customer_ref: customer.customerRef,
        firstname: customer.firstname || '',
        surname: customer.surname || '',
        email: customer.email || '',
        mobile_no: customer.mobileNo || customer.customerRef
      },
      meta: {
        type: 'subscription',
        repeat_frequency: transaction.frequency || 'monthly',
        repeat_start_date: transaction.startDate,
        repeat_end_date: transaction.endDate,
        biller_code: PWA_BILLER_CODE
      },
      details: {}
    }
  };

  try {
    const response = await axios.post(PWA_API_URL, payload, {
      headers: getHeaders(transactionRef)
    });

    return {
      success: true,
      transactionRef,
      requestRef,
      data: response.data
    };
  } catch (error) {
    console.error('Subscription Error:', error.response?.data || error.message);
    throw {
      success: false,
      message: error.response?.data?.message || 'Error creating subscription',
      error: error.response?.data || error.message
    };
  }
};

/**
 * Cancel Subscription (Cancel Mandate)
 * Cancels an active subscription mandate
 * 
 * @param {string} transactionRef - Original transaction reference
 * @param {object} customer - Customer details
 * @param {string} customer.customerRef - Customer phone number
 * @param {string} customer.firstname - Customer first name
 * @param {string} customer.surname - Customer surname
 * @param {string} customer.email - Customer email
 * @param {string} customer.mobileNo - Customer mobile number
 * @param {string} paymentId - Payment ID from subscription
 * @returns {object} - OnePipe API response
 */
const cancelSubscription = async (transactionRef, customer, paymentId) => {
  const requestRef = generateRequestRef();

  const payload = {
    request_ref: requestRef,
    request_type: 'Cancel Mandate',
    auth: {
      type: null,
      secure: null,
      auth_provider: 'PaywithAccount'
    },
    transaction: {
      mock_mode: process.env.PWA_MODE || 'Live',
      transaction_ref: transactionRef,
      transaction_desc: 'Cancel Mandate',
      transaction_ref_parent: null,
      amount: 0,
      customer: {
        customer_ref: customer.customerRef,
        firstname: customer.firstname || '',
        surname: customer.surname || '',
        email: customer.email || '',
        mobile_no: customer.mobileNo || customer.customerRef
      },
      meta: {
        payment_id: paymentId,
        biller_code: PWA_BILLER_CODE
      },
      details: {}
    }
  };

  try {
    const response = await axios.post(PWA_API_URL, payload, {
      headers: getHeaders(transactionRef)
    });

    return {
      success: true,
      transactionRef,
      requestRef,
      data: response.data
    };
  } catch (error) {
    console.error('Cancel Subscription Error:', error.response?.data || error.message);
    throw {
      success: false,
      message: error.response?.data?.message || 'Error cancelling subscription',
      error: error.response?.data || error.message
    };
  }
};

module.exports = {
  createSinglePayment,
  createSubscription,
  cancelSubscription
};