import express from 'express';
import { register, login } from '../controllers/authController.js';

const router = express.Router();

const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;
const nameRegex = /^[a-zA-Z ]{2,30}$/;

//  Signup route (frontend sends POST /api/auth/signup)
router.post('/signup', register);

//  Login route
router.post('/login', login);

export default router;
