import { Router } from 'express';
import { listStores, saveRating } from '../controllers/stores.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

export const storesRouter = Router();

storesRouter.use(authenticate, allowRoles('user'));
storesRouter.get('/', listStores);
storesRouter.put('/:id/rating', saveRating);
