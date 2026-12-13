/**
 * AI Drinking Water Filtration Agent - Backend Server
 * 
 * Express.js server that hosts the LangGraph AI agent workflow
 * for analyzing drinking water quality and recommending filtration systems.
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import waterAgentRouter from './routes/waterAgent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env first, then fallback to workspace root .env
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL, // e.g. https://your-app.vercel.app
].filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, health checks) and allowed origins
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, true); // Or set to callback(new Error('Not allowed by CORS')) to lock down
  },
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'AI Drinking Water Filtration Agent',
    timestamp: new Date().toISOString(),
    environment: {
      tavilyConfigured: !!process.env.TAVILY_API_KEY,
      nvidiaConfigured: !!process.env.NVIDIA_NIM_API_KEY
    }
  });
});

// Mount API routes
app.use('/api', waterAgentRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚰 AI Drinking Water Filtration Agent`);
  console.log(`   Server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   Agent:  POST http://localhost:${PORT}/api/water-agent\n`);
});
