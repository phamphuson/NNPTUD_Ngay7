const Message = require("../schemas/messages");
const { Op, fn, col, literal } = require('sequelize');
const { sequelize } = require('../utils/db');
const User = require('../schemas/users');

module.exports = {
    GetConversation: async function (meId, otherId) {
        try {
            return await Message.findAll({
                where: {
                    [Op.or]: [
                        { fromId: meId, toId: otherId },
                        { fromId: otherId, toId: meId }
                    ]
                },
                order: [['createdAt', 'ASC']],
                include: [
                    { model: User, as: 'sender', attributes: ['id', 'username', 'avatarUrl'] },
                    { model: User, as: 'receiver', attributes: ['id', 'username', 'avatarUrl'] }
                ]
            });
        } catch (error) {
            console.error("Error fetching conversation:", error);
            throw error;
        }
    },

    SendMessage: async function (fromId, toId, messageContent) {
        try {
            return await Message.create({
                fromId,
                toId,
                messageContent
            });
        } catch (error) {
            console.error("Error sending message:", error);
            throw error;
        }
    },

    GetRecentMessages: async function (meId) {
        try {
            // Fetch the single absolute latest message where the user is either sender or receiver
            const lastMessage = await Message.findOne({
                where: {
                    [Op.or]: [{ fromId: meId }, { toId: meId }]
                },
                order: [['createdAt', 'DESC']],
                include: [
                    { model: User, as: 'sender', attributes: ['id', 'username', 'avatarUrl'] },
                    { model: User, as: 'receiver', attributes: ['id', 'username', 'avatarUrl'] }
                ]
            });

            // Return as an array containing only the last message (if it exists)
            return lastMessage ? [lastMessage] : [];

        } catch (error) {
            console.error("Error fetching the latest message:", error);
            throw error;
        }
    }
};
