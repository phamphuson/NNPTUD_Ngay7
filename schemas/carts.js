const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');
const User = require('./users');

const Cart = sequelize.define('cart', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  items: {
    type: DataTypes.JSONB, // Stores the array of product/quantity pairs
    defaultValue: []
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: User,
      key: 'id'
    }
  }
}, {
  timestamps: true
});

Cart.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(Cart, { foreignKey: 'userId' });

module.exports = Cart;