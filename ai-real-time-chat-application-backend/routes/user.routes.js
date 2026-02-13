import { Router } from "express";
const router=Router();
import * as usercontroller from '../controller/user.controller.js'
import { body } from "express-validator";
import * as authMiddleware from '../middleware/auth.middleware.js'




// file: routes/user.routes.js

router.post('/register',
    body('name').isString().notEmpty().withMessage('Name is required'), // <-- Add validation for name
    body('email').isEmail().withMessage('email must be a valid email address'),
    body('password').isLength({min:6}).withMessage('password must be a valid email address'),
    usercontroller.createUsercontroller
);

router.post('/login',
    body('email').isEmail().withMessage('email must be a valid email address'),

    body('password').isLength({min:6}).withMessage('password must be a valid email address'),
    usercontroller.loginController
)
router.get('/profile',authMiddleware.authUser,usercontroller.profileController);

router.get('/logout',authMiddleware.authUser,usercontroller.logoutController);

router.get('/all',authMiddleware.authUser,usercontroller.getAllUsersController);



export default router;
