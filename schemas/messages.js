const { DataTypes } = require('sequelize');
const { sequelize } = require('../utils/db');
const User = require('./users');

const Message = sequelize.define('message', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fromId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  toId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  messageContent: {
    type: DataTypes.JSONB,
    allowNull: false,
    // Format: { type: 'file'|'text', text: 'content_or_path' }
  }
}, {
  timestamps: true
});

Message.belongsTo(User, { foreignKey: 'fromId', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'toId', as: 'receiver' });
User.hasMany(Message, { foreignKey: 'fromId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'toId', as: 'receivedMessages' });

module.exports = Message;
