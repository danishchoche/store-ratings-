import { Router } from 'express';
import { dashboard, addUser, listUsers, userDetails, addStore, assignOwner, listStores } from '../controllers/admin.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(authenticate, allowRoles('admin'));
adminRouter.get('/dashboard', dashboard);
adminRouter.post('/users', addUser);
adminRouter.get('/users', listUsers);
adminRouter.get('/users/:id', userDetails);
adminRouter.post('/stores', addStore);
adminRouter.get('/stores', listStores);
adminRouter.patch('/stores/:id/owner', assignOwner);
