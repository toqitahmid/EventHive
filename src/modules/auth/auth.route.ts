import { Router, type NextFunction, type Request, type Response } from "express";
import { authController } from './auth.controller';

const router = Router();

router.post('/signup', (req:Request, res:Response, next:NextFunction) => {
    authController.signup(req,res,next);
})
router.post('/login', (req:Request, res:Response, next:NextFunction) => {
    authController.login(req,res,next);
})

export const authRoute = router;