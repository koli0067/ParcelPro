import express, { Application, Request, Response } from 'express';
import cors from 'cors';

import env from './config/env';
import { checkAuthSession, handleAuthRequest } from './modules/auth/session';
import router from './routes';
import globalErrorHandler from './middlewares/globalErrorHandler';
import notFoundHandler from './middlewares/notFoundHandler';

const app: Application = express();

app.use(
  cors({
    origin: env.WEB_ORIGIN,
    credentials: true,
  }),
);

app.all('/api/v1/auth/get-session', checkAuthSession);
app.all('/api/v1/auth/*path', handleAuthRequest);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Express TypeScript API is running',
  });
});

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;