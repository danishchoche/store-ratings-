import { Router } from 'express';
import { dashboard } from '../controllers/owner.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

export const ownerRouter = Router();

ownerRouter.get('/dashboard', authenticate, allowRoles('owner'), dashboard);
