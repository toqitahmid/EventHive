import express, { type Application, type Request, type Response } from 'express';
import { authRoute } from './modules/auth/auth.route';
import { errorHandler } from './middlewares/error.middleware';
import cors from 'cors'
import { eventRoute } from './modules/events/event.route';
import { bookingRoute } from './modules/bookings/booking.route';
const app: Application = express();

// middlewares
app.use(cors())
app.use(express.json())

// [root]
app.get('/', (req:Request,res: Response) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running🚀"
    })
})

// [APIS]
app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute)

// 404 Handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

// Error Middleware
app.use(errorHandler);

export default app;