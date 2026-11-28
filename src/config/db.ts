import e from 'express';
import {Pool} from 'pg';
import { env } from './env';

export const pool = new Pool({
    connectionString: env.DATABASE_URL
});

export const initDB = async(): Promise<void> => {
    const client = await pool.connect();
    try{
        await client.query(`
        CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        )
        `);
        console.log('Database tables initialized successfully');
    }
    catch(err){
        console.log(err);
    }
}