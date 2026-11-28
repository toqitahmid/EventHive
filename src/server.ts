import app from "./app";
import { initDB, pool } from "./config/db";
import { env } from "./config/env";

const startServer = async() => {
    try{
        await initDB();
        app.listen(env.PORT, () => {
            console.log(`Server is running on PORT ${env.PORT} `)
        })
    }
    catch(error){
        console.error("Failed to start server:", error);
        await pool.end();
        process.exit(1);
    }
}

startServer();