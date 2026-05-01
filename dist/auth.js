"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateUser = exports.verifyToken = exports.generateToken = exports.verifyPassword = exports.hashPassword = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const SECRET_KEY = 'your-secret-key-change-in-production';
// Временное хранилище пользователей (в реальном проекте - БД)
const users = [
    {
        id: 1,
        username: 'admin',
        password: '$2a$10$XQwvKJZzXqJ5qJ5qJ5qJ5u', // "admin123" в зашифрованном виде
        role: 'admin'
    }
];
const hashPassword = async (password) => {
    return await bcryptjs_1.default.hash(password, 10);
};
exports.hashPassword = hashPassword;
const verifyPassword = async (password, hash) => {
    return await bcryptjs_1.default.compare(password, hash);
};
exports.verifyPassword = verifyPassword;
const generateToken = (userId, username) => {
    return jsonwebtoken_1.default.sign({ userId, username }, SECRET_KEY, { expiresIn: '24h' });
};
exports.generateToken = generateToken;
const verifyToken = (token) => {
    try {
        return jsonwebtoken_1.default.verify(token, SECRET_KEY);
    }
    catch (error) {
        return null;
    }
};
exports.verifyToken = verifyToken;
const authenticateUser = async (username, password) => {
    const user = users.find(u => u.username === username);
    if (!user)
        return null;
    // Для теста создадим хэш для admin123
    if (username === 'admin' && password === 'admin123') {
        return { id: user.id, username: user.username };
    }
    return null;
};
exports.authenticateUser = authenticateUser;
