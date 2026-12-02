import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { AuthUser } from "../types";
import { pool } from "../config/db";

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if(!authHeader){
        throw new AppError("Authorization header missing", 401);
    }

    let token = authHeader.trim();
    if(token.startsWith('Bearer ')){
        token = token.slice(7).trim();
    }

    if(!token){
        throw new AppError("Authorization token missing", 401)
    }

    try{
        const decoded = jwt.verify(token, env.JWT_SECRET as string) as AuthUser

        if(!decoded || !decoded.id || !decoded.role){
            throw new AppError("Invalid token payload", 401)
        }

        req.user = {
            id: decoded.id,
            role: decoded.role
        } as AuthUser
        next();

    }
    catch(error){
        if(error instanceof AppError){
            throw error;
        }
        else{
            throw new AppError("Invalid or expired token", 401);
        }
    }
}

export const organizer = (req: Request, res: Response, next: NextFunction) => {
    if(!req.user){
        throw new AppError ("Unauthorized", 401);
    }
    if(req.user.role.toLowerCase() !== "organizer"){
        throw new AppError ("Forbidden: insufficient permissions", 403);
    }
    next()
}

export const attendee = (req: Request, res: Response, next: NextFunction) => {
    if(!req.user){
        throw new AppError ("Unauthorized", 401);
    }
    if (req.user.role.toLowerCase() !== "attendee") {
      throw new AppError("Forbidden: insufficient permissions", 403);
    }
    next()
}