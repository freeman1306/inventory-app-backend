"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const server_1 = require("@apollo/server");
const express4_1 = require("@apollo/server/express4");
const cors_1 = __importDefault(require("cors"));
const schema_1 = require("./schema");
const resolvers_1 = require("./resolvers");
const auth_1 = require("./auth");
const app = (0, express_1.default)();
const httpServer = http_1.default.createServer(app);
// Socket.io
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});
let activeSessions = 0;
io.on('connection', (socket) => {
    activeSessions++;
    io.emit('session-count', activeSessions);
    console.log(`User connected. Active: ${activeSessions}`);
    socket.on('disconnect', () => {
        activeSessions--;
        io.emit('session-count', activeSessions);
        console.log(`User disconnected. Active: ${activeSessions}`);
    });
});
// GraphQL
const apolloServer = new server_1.ApolloServer({
    typeDefs: schema_1.typeDefs,
    resolvers: resolvers_1.resolvers,
});
const startServer = async () => {
    await apolloServer.start();
    app.use('/graphql', (0, cors_1.default)(), express_1.default.json(), (req, res, next) => {
        // Добавляем user в контекст
        req.context = { user: req.user };
        next();
    }, (0, express4_1.expressMiddleware)(apolloServer, {
        context: async ({ req }) => {
            return { user: req.user };
        }
    }));
    const PORT = 3001;
    httpServer.listen(PORT, () => {
        console.log(`🚀 Server ready at http://localhost:${PORT}`);
        console.log(`📡 GraphQL endpoint: http://localhost:${PORT}/graphql`);
        console.log(`🔌 WebSocket endpoint: ws://localhost:${PORT}`);
    });
};
app.get('/health', (req, res) => {
    res.json({ status: 'ok', activeSessions });
});
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
        const decoded = (0, auth_1.verifyToken)(token);
        if (decoded) {
            req.user = decoded;
        }
    }
    next();
};
app.use(authMiddleware);
app.post('/login', express_1.default.json(), async (req, res) => {
    const { username, password } = req.body;
    const user = await (0, auth_1.authenticateUser)(username, password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = (0, auth_1.generateToken)(user.id, user.username);
    res.json({ token, user: { id: user.id, username: user.username } });
});
// Эндпоинт для проверки токена
app.get('/verify', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
        return res.status(401).json({ valid: false });
    }
    const decoded = (0, auth_1.verifyToken)(token);
    res.json({ valid: !!decoded, user: decoded });
});
startServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});
