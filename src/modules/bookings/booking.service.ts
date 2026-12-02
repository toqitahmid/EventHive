import type { BookingTicketInput } from "./booking.interface";
import { AppError } from "../../utils/appError";
import { pool } from "../../config/db";

class BookingService{
    private formatePrice(price: string | number): string {
        const num = typeof price === 'number'?price: parseFloat(price);
        return isNaN(num)? '0.00': num.toFixed(2);
    }
    async createBooking(attendee_id: number, data: BookingTicketInput): Promise<void> {
        const {event_id, tickets_booked} = data;
        if(!event_id || !tickets_booked || tickets_booked <= 0){
            throw new AppError("Valid event_id and tickets_booked (>0) are required", 400)
        }

        const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [event_id]);

        const event = eventResult.rows[0];

        if(!event){
            throw new AppError("Event not found", 404);
        }
        if(event.organizer_id === attendee_id){
            throw new AppError("Forbidden: Organizers cannot book tickets for their own events", 403);
        }

        const updatedEvent = await pool.query(
            `UPDATE events
            SET available_seats = available_seats - $1,
            updated_at = CURRENT_TIMESTAMP
            WHERE id = $2 AND available_seats >= $1`,
            [tickets_booked, event_id]
        )

        if(updatedEvent.rowCount === 0){
            throw new AppError(
              "Insufficient available seats for this event",
              400,
            );
        }

        const totalPrice = this.formatePrice(parseFloat(event.price) * tickets_booked);

        const bookingResult = await pool.query(
            `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status) VALUES ($1, $2, $3, $4, 'confirmed')
            RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at
            `,
            [event_id, attendee_id, tickets_booked, totalPrice]
        );

        const booking = bookingResult.rows[0];
        return booking;
    }
}

export const bookingService = new BookingService();