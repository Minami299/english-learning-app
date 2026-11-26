import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import notiRoutes from './modules/notifications/noti.routes.js';
import reviewRoutes from './modules/review/review.routes.js';
import { sendSuccess } from './utils/response.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  return sendSuccess(res, { status: 'ok' }, 'Server is running');
});

app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
