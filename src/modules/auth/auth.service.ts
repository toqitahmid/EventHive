import type { Request, Response } from "express";
import { pool } from "../../config/db";
import { env } from "../../config/env";
import type { AuthUser } from "../../types";
import { AppError } from "../../utils/appError";
import type { loginUser, SingupUser } from "./auth.interface";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'

class AuthService {
  async signup(data: SingupUser): Promise<void> {
    const { name, email, password, role } = data;
    if (!name) {
      throw new AppError("Name is required", 400);
    } else if (!email) {
      throw new AppError("Email is required", 400);
    } else if (!password) {
      throw new AppError("Password is required", 400);
    } else if (!role) {
      throw new AppError("Role is required", 400);
    }

    if (role && !["attendee", "organizer"].includes(role)) {
      throw new AppError("Role must be either attendee or orgamizer", 400);
    }

    const user = await pool.query(`SELECT id FROM users WHERE email = $1`, [
      email,
    ]);

    if (user.rows.length > 0) {
      throw new AppError("Email already registered", 409);
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, role) VALUES($1, $2, $3, $4)
            RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role],
    );

    return result.rows[0];
  }

  async login(req: Request, res:Response, data: loginUser): Promise<any> {
    const { email, password } = data;
    if (!email) {
      throw new AppError("Email is required", 400);
    }
    if (!password) {
      throw new AppError("Password is required", 400);
    }

    const result = await pool.query(
      `SELECT id, name, email, password, role FROM users WHERE email = $1`,
      [email],
    );

    const user = result.rows[0];
    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    const jwtPayload: AuthUser = {
      id: user.id,
      role: user.role,
    };

    const token = jwt.sign(jwtPayload, env.JWT_SECRET as any, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });
    const refreshToken = jwt.sign(jwtPayload, env.REFRESH_SECRET as any, {
      expiresIn: env.REFRESH_EXPIRES_IN as any,
    });

    res.cookie("refreshToken", refreshToken, {httpOnly: true, secure: true, sameSite: 'lax'})

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}

export const authService = new AuthService();