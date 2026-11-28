import { pool } from "../../config/db";
import { AppError } from "../../utils/appError";
import type { SingupUser } from "./auth.interface";
import bcrypt from "bcrypt"

class AuthService {
    async signup(data: SingupUser): Promise<void> {
        const {name, email, password, role} = data;
        if(!name){
            throw new AppError("Name is required", 400);
        }
        else if(!email){
            throw new AppError("Email is required", 400);
        }
        else if(!password){
            throw new AppError("Password is required", 400);
        }
        else if(!role){
            throw new AppError("Role is required", 400);
        }
        
        if(role && !['attendee', 'organizer'].includes(role)){
            throw new AppError("Role must be either attendee or orgamizer", 400);
        }

        const user = await pool.query(
            `SELECT id FROM users WHERE email = $1`,[email]
        )

        if(user.rows.length > 0){
            throw new AppError("Email already registered", 409)
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const result = await pool.query(
            `INSERT INTO users (name, email, password, role) VALUES($1, $2, $3, $4)
            RETURNING id, name, email, role, created_at, updated_at`,
            [name, email, hashedPassword, role]
        )

        return result.rows[0];
    }
}

export const authService = new AuthService();