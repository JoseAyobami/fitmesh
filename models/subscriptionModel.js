const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Subscription = sequelize.define('Subscription', {
  userId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  transactionRef: { 
    type: DataTypes.STRING, 
    unique: true, 
    allowNull: false 
  },
  paymentId: {
    type: DataTypes.STRING,
    allowNull: true // Set after first payment/activation
  },
  amount: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    comment: 'Amount in kobo'
  },
  status: { 
    type: DataTypes.ENUM('pending', 'active', 'inactive', 'cancelled', 'payment_failed', 'expired'),
    defaultValue: 'pending'
  },
  startDate: { 
    type: DataTypes.DATE, 
    allowNull: false 
  },
  endDate: { 
    type: DataTypes.DATE, 
    allowNull: false 
  },
  frequency: { 
    type: DataTypes.ENUM('daily', 'weekly', 'monthly'),
    allowNull: false,
    defaultValue: 'monthly'
  },
  planType: {
    type: DataTypes.ENUM('basic', 'premium', 'elite'),
    allowNull: true
  },
  lastPaymentDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  nextPaymentDate: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

module.exports = Subscription;
