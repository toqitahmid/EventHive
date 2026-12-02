import { Router, type NextFunction, type Request, type Response } from "express";
import { bookingController } from "./booking.controller";
import { attendee, authenticate } from "../../middlewares/auth.middleware";


const router = Router();

router.post("/", authenticate, attendee, (req: Request, res:Response, next:NextFunction) => {bookingController.createBooking(req,res,next)})


export const bookingRoute = router;