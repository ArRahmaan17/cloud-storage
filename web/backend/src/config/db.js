"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = exports.query = void 0;
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
const pool = new pg_1.Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'cloud_storage',
});
// Simple query helper
const query = (text, params) => pool.query(text, params);
exports.query = query;
// Quick DB health check
const connectDB = async () => {
    try {
        const client = await pool.connect();
        console.log('✅ Connected to Database');
        client.release();
    }
    catch (error) {
        console.error('❌ Database connection error', error);
    }
};
exports.connectDB = connectDB;
//# sourceMappingURL=db.js.map