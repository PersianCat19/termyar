import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../common/async-handler';
import { sessionSchema, sessionUpdateSchema, studyService } from './study.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/sessions',
  asyncHandler(async (req, res) => {
    const from = req.query.from ? new Date(String(req.query.from)) : undefined;
    const to = req.query.to ? new Date(String(req.query.to)) : undefined;
    res.json({ sessions: await studyService.list(req.userId as string, from, to) });
  }),
);

router.post(
  '/sessions',
  asyncHandler(async (req, res) => {
    const data = sessionSchema.parse(req.body);
    res.status(201).json({ session: await studyService.create(req.userId as string, data) });
  }),
);

router.patch(
  '/sessions/:id',
  asyncHandler(async (req, res) => {
    const data = sessionUpdateSchema.parse(req.body);
    res.json({ session: await studyService.update(req.userId as string, req.params.id as string, data) });
  }),
);

router.delete(
  '/sessions/:id',
  asyncHandler(async (req, res) => {
    await studyService.remove(req.userId as string, req.params.id as string);
    res.json({ message: 'جلسه مطالعه حذف شد' });
  }),
);

export default router;
