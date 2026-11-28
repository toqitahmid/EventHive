import e from 'express';
import {Pool} from 'pg';
import { env } from './env';

export const pool = new Pool({
    connectionString: env.DATABASE_URL
});

export const initDB = async(): Promise<void> => {
    const client = await pool.connect();
    try{

    }
    catch(err){
        
    }
}