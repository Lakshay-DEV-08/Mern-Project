import express from 'express';
import { addOrderItems, cancelOrder, getMyOrders, getOrders, updateOrderStatus } from '../controllers/orderController.js';
import { admin, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, admin, getOrders).post(protect, addOrderItems);
router.route('/myorders').get(protect, getMyOrders);
router.patch('/:id/status', protect, admin, updateOrderStatus);
router.route('/:id').delete(protect, cancelOrder);

export default router;