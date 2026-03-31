const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');
const Product = require('./products');

const Inventory = sequelize.define('inventory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  reserved: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  soldCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: Product,
      key: 'id'
    }
  }
}, {
  timestamps: true
});

Inventory.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasOne(Inventory, { foreignKey: 'productId' });

module.exports = Inventory;