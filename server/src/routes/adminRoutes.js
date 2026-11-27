import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getOverviewStats,
  getUserById,
  getUsers,
  updateUser,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/roles.js';

const router = Router();

// Every admin route requires authentication and the admin role
router.use(protect, authorize(ROLES.ADMIN));

router.get('/stats', getOverviewStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', createUser);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

export default router;
