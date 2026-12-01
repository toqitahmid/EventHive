import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { bookingService } from "./booking.service";
class BookingController {
  async createBooking(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const result = await bookingService.createBooking();
  }
}

export const bookingController = new BookingController();
