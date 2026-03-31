const userModel = require("../schemas/users");
const Role = require("../schemas/roles");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports = {
    CreateAnUser: async function (username, password, email, roleId, fullName, avatarUrl, status, loginCount, options = {}) {
        try {
            const newItem = await userModel.create({
                username: username,
                password: password,
                email: email,
                fullName: fullName,
                avatarUrl: avatarUrl,
                status: status,
                roleId: roleId,
                loginCount: loginCount
            }, options);
            return newItem;
        } catch (error) {
            console.error("Error creating user:", error);
            throw error;
        }
    },
    GetAllUser: async function () {
        try {
            return await userModel.findAll({
                where: { isDeleted: false },
                include: { model: Role, as: 'role' }
            });
        } catch (error) {
            console.error("Error fetching all users:", error);
            return [];
        }
    },
    GetUserById: async function (id) {
        try {
            return await userModel.findOne({
                where: {
                    isDeleted: false,
                    id: id
                },
                include: { model: Role, as: 'role' }
            });
        } catch (error) {
            console.error("Error fetching user by ID:", error);
            return false;
        }
    },
    GetUserByEmail: async function (email) {
        try {
            return await userModel.findOne({
                where: {
                    isDeleted: false,
                    email: email
                }
            });
        } catch (error) {
            console.error("Error fetching user by email:", error);
            return false;
        }
    },
    GetUserByToken: async function (token) {
        try {
            const user = await userModel.findOne({
                where: {
                    isDeleted: false,
                    forgotPasswordToken: token
                }
            });
            if (user && user.forgotPasswordTokenExp > Date.now()) {
                return user;
            }
            return false;
        } catch (error) {
            console.error("Error fetching user by token:", error);
            return false;
        }
    },
    QueryLogin: async function (username, password) {
        if (!username || !password) {
            return false;
        }
        try {
            const user = await userModel.findOne({
                where: {
                    username: username,
                    isDeleted: false
                }
            });
            if (user) {
                if (user.lockTime && user.lockTime > Date.now()) {
                    return false;
                } else {
                    if (bcrypt.compareSync(password, user.password)) {
                        user.loginCount = 0;
                        await user.save();
                        const token = jwt.sign({
                            id: user.id
                        }, 'secret', {
                            expiresIn: '1d'
                        });
                        return token;
                    } else {
                        // Error password
                        user.loginCount++;
                        if (user.loginCount >= 3) {
                            user.loginCount = 0;
                            user.lockTime = Date.now() + 3600000;
                        }
                        await user.save();
                        return false;
                    }
                }
            } else {
                return false;
            }
        } catch (error) {
            console.error("Error login query:", error);
            return false;
        }
    },
    ChangePassword: async function (user, oldPassword, newPassword) {
        try {
            if (bcrypt.compareSync(oldPassword, user.password)) {
                user.password = newPassword;
                await user.save();
                return true;
            } else {
                return false;
            }
        } catch (error) {
            console.error("Error changing password:", error);
            return false;
        }
    }
};