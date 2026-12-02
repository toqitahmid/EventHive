import { pool } from "../../config/db";
import type { AuthUser } from "../../types";
import { AppError } from "../../utils/appError";
import type { EventData, UpdateEventInput } from "./event.interface";

class EventService {
  private formatPrice(price: string | number): string {
    const num = typeof price === "number" ? price : parseFloat(price);
    return isNaN(num) ? "0.00" : num.toFixed(2);
  }

  async createEvent(data: EventData, authUser: AuthUser): Promise<void> {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
    } = data;

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      !total_seats ||
      !available_seats ||
      !price
    ) {
      throw new AppError("Insufficient fields", 400);
    }

    const result = await pool.query(
      `
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at 
        `,
      [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        authUser.id,
      ],
    );

    const event = result.rows[0];
    return event;
  }

  async getAllEvent(): Promise<any> {
    const events = await pool.query(`
        SELECT * FROM events
      `);

    return events.rows;
  }

  async getEventById(eventId: number): Promise<any> {
    if (!eventId) {
      throw new AppError("Invalid event Id", 400);
    }

    const result = await pool.query(
      `
    SELECT
      e.id, e.title, e.description, e.category, e.date, e.location,
      e.total_seats, e.available_seats, e.price, e.organizer_id,
      e.created_at, e.updated_at,
      u.id AS organizer_user_id,
      u.name AS organizer_name,
      u.email AS organizer_email
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
      [eventId],
    );

    const event = result.rows[0];
    if (!event) {
      throw new AppError("Event Not Found", 404);
    }

    return {
      id: event.id,
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date,
      location: event.location,
      total_seats: event.total_seats,
      available_seats: event.available_seats,
      price: event.price,
      organizer: {
        id: event.organizer_user_id,
        name: event.organizer_name,
        email: event.organizer_email,
      },
      created_at: event.created_at,
      updated_at: event.updated_at,
    };
  }

  async updateEvent(id: number, userId: number, data: any): Promise<void> {
    const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
      id,
    ]);
    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (event.organizer_id !== userId) {
      throw new AppError(
        "Forbidden: You do not have permission to update this event",
        403,
      );
    }

    const fields: Record<string, unknown> = {};
    const allowedFields: (keyof UpdateEventInput)[] = [
      "title",
      "description",
      "category",
      "location",
      "total_seats",
    ];

    for (const key of allowedFields) {
      if (data[key] !== undefined) {
        fields[key] = data[key];
      }
    }

    if (data.price !== undefined) {
      fields.price = this.formatPrice(data.price);
    }
    if (data.total_seats !== undefined) {
      const soldResult = await pool.query(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );
      const sold = soldResult.rows[0].sold;

      if (data.total_seats < sold) {
        throw new AppError(
          `Cannot reduce total seats to ${data.total_seats}. Already sold ${sold} confirmed seats.`,
          400,
        );
      }

      fields.available_seats = data.total_seats - sold;
    }

    const keys = Object.keys(fields);
    if (keys.length === 0) {
      throw new AppError(
        "At least one valid field must be provided for update",
        400,
      );
    }

    const setClause = keys
      .map((key, index) => `${key} = $${index + 1}`)
      .join(", ");
    const values = [...Object.values(fields), id];

    const result = await pool.query(
      `UPDATE events
       SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${values.length}
       RETURNING id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at`,
      values,
    );

    const row = result.rows[0];
    row.price = this.formatPrice(row.price);
    return row;
  }

  async deleteEvent(id: number, userId: number) {
    const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [
      id,
    ]);
    if (eventResult.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== userId) {
      throw new AppError(
        "Forbidden: You do not have permission to delete this event",
        403,
      );
    }

    const confirmedBookings = await pool.query(
      `SELECT COUNT(*)::int as count FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );

    if (confirmedBookings.rows[0].count > 0) {
      throw new AppError("Cannot delete event with confirmed bookings", 400);
    }

    await pool.query("DELETE FROM events WHERE id = $1", [id]);
    return null;
  }
}

export const eventService = new EventService();
