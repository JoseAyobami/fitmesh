const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Trainer = sequelize.define('Trainer', {
  name: { type: DataTypes.STRING, allowNull: false },
  specialty: { type: DataTypes.STRING, allowNull: false },
  photo: { type: DataTypes.STRING },
});

module.exports = Trainer;