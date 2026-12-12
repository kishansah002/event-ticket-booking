import express, { Router, type RequestHandler } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import * as eventImageService from '../services/eventImageService';
import { AppError } from '../utils/AppError';

/**
 * Event poster images. Reading is public because browsers load images with
 * plain <img> tags, which cannot send the login token; changes are admin-only.
 * Mounted before the main event router so the GET skips its login check.
 */
export const eventImageRouter = Router();
const adminOnly = [authenticate, requireRole('admin')];

const rawImage = express.raw({ type: () => true, limit: eventImageService.MAX_IMAGE_BYTES });
/** Reads the request body as raw bytes, with a friendly message when it is too big. */
const readImageBody: RequestHandler = (req, res, next) => {
  rawImage(req, res, (err?: { type?: string }) => {
    if (err?.type === 'entity.too.large') return next(new AppError(413, 'Image must be 2 MB or smaller'));
    next(err);
  });
};

eventImageRouter.get('/:id/image', async (req, res) => {
  const image = await eventImageService.getEventImage(req.params.id);
  res.set({
    'Content-Type': image.contentType,
    'X-Content-Type-Options': 'nosniff',
    // URLs carry ?v=<timestamp>, so a new upload gets a new URL and caching is safe.
    'Cache-Control': 'public, max-age=31536000, immutable',
  });
  res.send(image.data);
});

eventImageRouter.put('/:id/image', ...adminOnly, readImageBody, async (req, res) => {
  res.json({ event: await eventImageService.setEventImage(req.params.id as string, req.body) });
});

eventImageRouter.delete('/:id/image', ...adminOnly, async (req, res) => {
  res.json({ event: await eventImageService.removeEventImage(req.params.id as string) });
});
