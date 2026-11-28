import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import homeRoutes from './modules/home/home.routes.js';
import { sendSuccess } from './utils/response.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  return sendSuccess(res, { status: 'ok' }, 'Server is running');
});

app.use('/api/auth', authRoutes);
app.use('/api/home', homeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
