import { Router, type NextFunction, type Request, type Response } from "express";
import { eventController } from "./event.controller";
import { authenticate, organizer } from "../../middlewares/auth.middleware";



const router = Router();


// protected routes (orgranizer only)
router.post("/", 
    authenticate, 
    organizer,
    (req: Request, res: Response, next: NextFunction) => {eventController.createEvent(req,res,next)});

router.patch("/:id", authenticate, organizer, (req: Request, res: Response, next: NextFunction) =>
  eventController.updateEvent(req, res, next),
);

router.delete(
  "/:id",
  authenticate,
  organizer,
  (req: Request, res: Response, next: NextFunction) => {
    eventController.deleteEvent(req, res, next);
  },
);


// public routes
router.get("/", (req: Request, res: Response, next: NextFunction) => {eventController.getAllEvent(req,res,next)})

router.get("/:id", (req: Request, res: Response, next: NextFunction) => (eventController.getEventById(req,res,next)))



export const eventRoute = router;