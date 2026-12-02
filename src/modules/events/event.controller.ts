import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.services";
import type { AuthUser } from "../../types";
import { sendSuccess } from "../../utils/response";

class EventController {
  async createEvent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await eventService.createEvent(
        req.body,
        req.user as AuthUser,
      );
      sendSuccess(res, 201, "Event created successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getAllEvent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await eventService.getAllEvent();
      sendSuccess(res, 200, "Events retrieved successfully", result);
    } catch (error) {
      next(error);
    }
  }
  async getEventById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = req.params.id;
      const eventId = parseInt(id as any);
      const result = await eventService.getEventById(eventId);
      sendSuccess(res, 200, "Events retrieved successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async updateEvent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = Number(req.params.id as string);
      const userId = req.user!.id;

      const updatedEvent = await eventService.updateEvent(id, userId, req.body);
      sendSuccess(res, 200, "Event updated successfully", updatedEvent);
    } catch (error) {
      next(error);
    }
  }

  async deleteEvent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      

      const userId = req.user!.id;
      await eventService.deleteEvent(id, userId);
      sendSuccess(res, 200, "Event deleted successfully", null);
    } catch (error) {
      next(error);
    }
  }
}

export const eventController = new EventController();