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

    async getAllBooking(attendee_id: number): Promise<any>{
        const query = `
      SELECT 
        b.id,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at,
        e.id as event_id,
        e.title as event_title,
        e.date as event_date,
        e.location as event_location
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `;

        const result = await pool.query(query, [attendee_id]);

        return result.rows.map((row) => ({
          id: row.id,
          event: {
            id: row.event_id,
            title: row.event_title,
            date: row.event_date,
            location: row.event_location,
          },
          tickets_booked: row.tickets_booked,
          total_price: this.formatePrice(row.total_price),
          status: row.status,
          created_at: row.created_at,
        }));
    }

    async cancelBooking(booking_id: number): Promise<void> {
        console.log(booking_id);
        const bookingResult = await pool.query('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [booking_id]);
        

        if(bookingResult.rows.length === 0){
             throw new AppError("Booking not found", 404);
        }
        const booking = bookingResult.rows[0];
         if (booking.status === "cancelled") {
           throw new AppError("Booking is already cancelled", 409);
         }

         const updatedBookingResult = await pool.query(
           `UPDATE bookings 
         SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1 
         RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
           [booking_id],
         );

        return updatedBookingResult.rows[0];

    }
}

export const bookingService = new BookingService();