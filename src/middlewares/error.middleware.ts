import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";

export const errorHandler = (err: any, _rep: Request, res: Response, _next: NextFunction) => {
    // Handle AppError
    if(err instanceof AppError){
        res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
        return;
    }

    res.status(500).json({
        success: false,
        message: "Internal server error",
    })
    console.log(err);
}