const crypto = require('crypto');

/**
 * Generate MD5 signature for OnePipe API requests
 * @param {string} transactionRef - Transaction reference
 * @param {string} apiKey - OnePipe API key
 * @returns {string} - MD5 signature
 */
const generateSignature = (transactionRef, apiKey) => {
  const signatureString = `${transactionRef};${apiKey}`;
  return crypto.createHash('md5').update(signatureString).digest('hex');
};

/**
 * Encrypt account details using TripleDES for subscription auth
 * Format: {account_number};{cbn_bankcode}
 * @param {string} accountNumber - Customer bank account number
 * @param {string} bankCode - CBN bank code
 * @param {string} secretKey - OnePipe secret key (24 bytes for TripleDES)
 * @returns {string} - Base64 encoded encrypted string
 */
const encryptAccountDetails = (accountNumber, bankCode, secretKey) => {
  const plainText = `${accountNumber};${bankCode}`;
  
  // Ensure key is 24 bytes for TripleDES
  const key = Buffer.alloc(24);
  Buffer.from(secretKey).copy(key);
  
  // Create cipher with TripleDES (DES-EDE3)
  const cipher = crypto.createCipheriv('des-ede3', key, null);
  
  let encrypted = cipher.update(plainText, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  
  return encrypted;
};

/**
 * Verify webhook signature from OnePipe
 * @param {string} payload - Request body as string
 * @param {string} receivedSignature - Signature from headers
 * @param {string} secretKey - OnePipe secret key
 * @returns {boolean} - Whether signature is valid
 */
const verifyWebhookSignature = (payload, receivedSignature, secretKey) => {
  const expectedSignature = crypto
    .createHmac('sha512', secretKey)
    .update(typeof payload === 'string' ? payload : JSON.stringify(payload))
    .digest('hex');
  
  return receivedSignature === expectedSignature;
};

/**
 * Generate unique request reference
 * @returns {string} - Unique reference string
 */
const generateRequestRef = () => {
  return `REQ-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};

/**
 * Generate unique transaction reference
 * @param {string} prefix - Optional prefix for the reference
 * @returns {string} - Unique transaction reference
 */
const generateTransactionRef = (prefix = 'TXN') => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};

/**
 * Format date for OnePipe API (yyyy-MM-dd-hh-mm-ss)
 * @param {Date} date - Date object
 * @returns {string} - Formatted date string
 */
const formatDateForPWA = (date) => {
  const pad = (num) => String(num).padStart(2, '0');
  
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
};

module.exports = {
  generateSignature,
  encryptAccountDetails,
  verifyWebhookSignature,
  generateRequestRef,
  generateTransactionRef,
  formatDateForPWA
};
