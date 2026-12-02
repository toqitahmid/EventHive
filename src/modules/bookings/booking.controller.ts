import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { bookingService } from "./booking.service";
import { sendSuccess } from "../../utils/response";
class BookingController {
  async createBooking(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const attendee_id = req.user!.id;
      console.log(attendee_id);
      const result = await bookingService.createBooking(attendee_id, req.body);

      sendSuccess(res, 201, "Tickets booked successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getAllBooking(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const attendee_id = req.user!.id;
      const result = await bookingService.getAllBooking(attendee_id);
      sendSuccess(res, 200, "Bookings retrieved successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async cancelBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try{
      const id = Number(req.params.id as string);
      const result = await bookingService.cancelBooking(id);
      sendSuccess(res, 200, "Booking cancelled successfully", result);
    }
    catch(error){
      next(error);
    }
  };
}

export const bookingController = new BookingController();
