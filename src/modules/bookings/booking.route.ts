import { Router, type NextFunction, type Request, type Response } from "express";
import { bookingController } from "./booking.controller";
import { attendee, authenticate } from "../../middlewares/auth.middleware";


const router = Router();

// protected route for attendee

router.get("/", authenticate, attendee, (req: Request, res:Response, next:NextFunction) => {bookingController.getAllBooking(req,res,next)});

router.post("/", authenticate, attendee, (req: Request, res:Response, next:NextFunction) => {bookingController.createBooking(req,res,next)});

router.post("/:id/cancel", authenticate, attendee, (req: Request, res:Response, next:NextFunction) => {bookingController.cancelBooking(req,res,next)});



export const bookingRoute = router;