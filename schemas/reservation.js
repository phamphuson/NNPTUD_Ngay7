const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');
const User = require('./users');

const Reservation = sequelize.define('reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  items: {
    type: DataTypes.JSONB, // Stores the array of reservation items
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM("actived", "cancelled", "expired", "paid"),
    defaultValue: "actived"
  },
  expiredIn: {
    type: DataTypes.DATE
  },
  amount: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  }
}, {
  timestamps: true
});

Reservation.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Reservation, { foreignKey: 'userId' });

module.exports = Reservation;