import express from 'express';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';
import { storesRouter } from './routes/stores.js';
import { ownerRouter } from './routes/owner.js';
import { handleError, HttpError } from './middleware/errors.js';

if (Buffer.byteLength(process.env.JWT_SECRET ?? '') < 32) {
  console.error('Set JWT_SECRET to a random value of at least 32 bytes in server/.env.');
  process.exit(1);
}

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use('/api', (_request, response, next) => {
  response.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json());
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/stores', storesRouter);
app.use('/api/owner', ownerRouter);
app.use((_request, _response, next) => next(new HttpError(404, 'Endpoint not found.')));
app.use(handleError);

app.listen(port, '127.0.0.1', () => {
  console.log(`Express is running at http://127.0.0.1:${port}`);
});
