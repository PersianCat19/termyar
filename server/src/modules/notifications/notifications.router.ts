import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../common/async-handler';
import { notificationsService } from './notifications.service';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

notificationsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const unreadOnly = req.query.unread === '1';
    res.json(await notificationsService.list(req.userId as string, unreadOnly));
  }),
);

notificationsRouter.get(
  '/unread-count',
  asyncHandler(async (req, res) => {
    res.json({ count: await notificationsService.unreadCount(req.userId as string) });
  }),
);

notificationsRouter.post(
  '/scan',
  asyncHandler(async (req, res) => {
    res.json({ created: await notificationsService.scan(req.userId as string) });
  }),
);

notificationsRouter.post(
  '/read-all',
  asyncHandler(async (req, res) => {
    await notificationsService.markAllRead(req.userId as string);
    res.status(204).end();
  }),
);

notificationsRouter.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    await notificationsService.markRead(req.userId as string, String(req.params.id));
    res.status(204).end();
  }),
);
