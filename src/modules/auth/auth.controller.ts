import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import { sendSuccess } from "../../utils/response";

export class AuthController {
  async signup(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.signup(req.body);

      sendSuccess(res, 201, "User registered successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res:Response, next: NextFunction): Promise<void> {
    try{
        const result = await authService.login(req,res,req.body)
        sendSuccess(res,200, "User login successfully", result)
    }
    catch(error){
        next(error);
    }
  }
}

export const authController = new AuthController();
