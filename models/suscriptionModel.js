const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Subscription = sequelize.define('Subscription', {
  userId: { type: DataTypes.INTEGER, allowNull: false },
  transactionRef: { type: DataTypes.STRING, unique: true, allowNull: false },
  amount: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'inactive' },
  startDate: { type: DataTypes.DATE, allowNull: false },
  endDate: { type: DataTypes.DATE, allowNull: false },
  frequency: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Subscription;