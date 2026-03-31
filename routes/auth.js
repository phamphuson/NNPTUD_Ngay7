const express = require("express");
const router = express.Router();
const userController = require('../controllers/users');
const { RegisterValidator, validatedResult, ChangePasswordValidator } = require('../utils/validator');
const { CheckLogin } = require('../utils/authHandler');
const crypto = require('crypto');
const { sendMail } = require('../utils/sendMail');
const cartModel = require('../schemas/carts');
const Role = require('../schemas/roles');
const { sequelize } = require('../utils/db');

// login
router.post('/login', async function (req, res, next) {
    let { username, password } = req.body;
    let result = await userController.QueryLogin(username, password);
    if (!result) {
        res.status(401).send("thong tin dang nhap khong dung");
    } else {
        res.cookie("TOKEN_NNPTUD_C3", result, {
            maxAge: 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: false
        });
        res.send(result);
    }
});

// register
router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    const t = await sequelize.transaction();
    try {
        let { username, password, email } = req.body;
        
        // Find default role 'USER'
        let defaultRole = await Role.findOne({ where: { name: 'USER' } });
        let roleId = defaultRole ? defaultRole.id : 1;

        let newUser = await userController.CreateAnUser(
            username, password, email, roleId, 
            "", "https://i.sstatic.net/l60Hf.png", false, 0, 
            { transaction: t }
        );
        
        let newCart = await cartModel.create({
            userId: newUser.id
        }, { transaction: t });

        await t.commit();
        res.status(201).send(newCart);
    } catch (error) {
        await t.rollback();
        res.status(400).send(error.message);
    }
});

router.get('/me', CheckLogin, function (req, res, next) {
    res.send(req.user);
});

router.post('/changepassword', CheckLogin, ChangePasswordValidator, validatedResult, async function (req, res, next) {
    let { oldpassword, newpassword } = req.body;
    let user = req.user;
    let result = await userController.ChangePassword(user, oldpassword, newpassword);
    if (!result) {
        res.status(400).send("mat khau cu khong dung");
    } else {
        res.send("doi thanh cong");
    }
});

router.post('/logout', CheckLogin, async function (req, res, next) {
    res.cookie("TOKEN_NNPTUD_C3", null, {
        maxAge: 0
    });
    res.send("logout");
});

module.exports = router;