import { pool } from "../../config/db";
import type { AuthUser } from "../../types";
import { AppError } from "../../utils/appError";
import type { EventData } from "./event.interface";

class EventService{
    async createEvent(data: EventData, authUser: AuthUser): Promise<void> {
        const {title, description, category, date, location, total_seats, available_seats, price} = data;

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

    async getAllEvent(): Promise<any>{
      const events = await pool.query(`
        SELECT * FROM events
      `)

      return events.rows;
    }
}

export const eventService = new EventService()