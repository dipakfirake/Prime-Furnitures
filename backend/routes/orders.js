import express from 'express';
const router = express.Router();
import { protect, admin } from '../middleware/auth.js';
import * as orderController from '../controllers/orderController.js'; // ✅ Make sure this path is correct

//  Create new order
router.post('/', protect, orderController.createOrder);

//  Get user’s own orders
router.get('/my', protect, orderController.getOrdersForUser);

//  Get all orders (admin only)
router.get('/', protect, admin, orderController.getAllOrders);

//  Update order status (admin)
router.put('/:id', protect, admin, orderController.updateOrder);

export default router;
