const { DataTypes, Op } = require('sequelize');
const { sequelize } = require('../utils/db');
const Category = require('./categories');

const Product = sequelize.define('product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  sku: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  price: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ""
  },
  images: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: ["https://i.imgur.com/ZANVnHE.jpeg"]
  },
  isDeleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Category,
      key: 'id'
    }
  }
}, {
  timestamps: true,
  hooks: {
    beforeValidate: async (product) => {
      if (product.slug && (product.changed('slug') || product.isNewRecord)) {
        // Simple slug uniquifier logic mirroring the Mongoose hook
        const count = await Product.count({
          where: {
            slug: {
              [Op.like]: `${product.slug}%`
            },
            id: { [Op.ne]: product.id || 0 }
          }
        });
        if (count > 0) {
          product.slug = `${product.slug}-${count}`;
        }
      }
    }
  }
});

Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });
Category.hasMany(Product, { foreignKey: 'categoryId' });

module.exports = Product;
