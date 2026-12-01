import { Router } from 'express';
import { signup, login, currentUser, logout, changePassword } from '../controllers/auth.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/signup', signup);
authRouter.post('/login', login);
authRouter.get('/me', authenticate, currentUser);
authRouter.post('/logout', authenticate, logout);
authRouter.patch('/password', authenticate, allowRoles('admin', 'user', 'owner'), changePassword);
