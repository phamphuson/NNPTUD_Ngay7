const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messages');
const { CheckLogin } = require('../utils/authHandler');
const { uploadAny } = require('../utils/uploadHandler');

// 1. GET /:userID - Get conversation history
router.get('/:userID', CheckLogin, async (req, res) => {
    try {
        const meId = req.user.id;
        const otherId = req.params.userID;
        const messages = await messageController.GetConversation(meId, otherId);
        res.send(messages);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// 2. POST / - Send a message (handles text or file)
// Note: Flexible field handling to avoid "Unexpected field" errors from Postman
router.post('/', CheckLogin, uploadAny.any(), async (req, res) => {
    try {
        const fromId = req.user.id;
        const toId = req.body.to;
        
        if (!toId) {
            return res.status(400).send({ message: "Recipient 'to' is required" });
        }

        let messageContent = {
            type: 'text',
            text: req.body.text || ""
        };

        // Check if any file was uploaded (multer .any() puts them in req.files)
        if (req.files && req.files.length > 0) {
            messageContent.type = 'file';
            messageContent.text = req.files[0].path; // Store the first file path
        }

        const newMessage = await messageController.SendMessage(fromId, toId, messageContent);
        res.status(201).send(newMessage);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// 3. GET / - Get the last message of each conversation
router.get('/', CheckLogin, async (req, res) => {
    try {
        const meId = req.user.id;
        const recentMessages = await messageController.GetRecentMessages(meId);
        res.send(recentMessages);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;
