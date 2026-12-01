import { Router, type NextFunction, type Request, type Response } from "express";
import { bookingController } from "./booking.controller";


const router = Router();

router.post("/", (req: Request, res:Response, next:NextFunction) => {bookingController.createBooking(req,res,next)})