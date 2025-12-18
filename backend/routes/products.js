import express from 'express';
const router = express.Router();
import { protect, admin } from '../middleware/auth.js';
import * as productController from '../controllers/productController.js';


router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);

// Handle product creation
// Create product 
router.post('/', protect, admin, productController.createProduct);

router.put('/:id', protect, admin, productController.updateProduct);
router.delete('/:id', protect, admin, productController.deleteProduct);

export default router;
