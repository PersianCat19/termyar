import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../common/async-handler';
import { examSchema, examsService, readinessItemSchema } from './exams.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json({ exams: await examsService.list(req.userId as string) });
  }),
);

router.get(
  '/upcoming',
  asyncHandler(async (req, res) => {
    const days = Number(req.query.days) || 30;
    res.json({ exams: await examsService.upcoming(req.userId as string, days) });
  }),
);

router.post(
  '/course/:courseId',
  asyncHandler(async (req, res) => {
    const data = examSchema.parse(req.body);
    res.status(201).json({ exam: await examsService.create(req.userId as string, req.params.courseId as string, data) });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = examSchema.parse(req.body);
    res.json({ exam: await examsService.update(req.userId as string, req.params.id as string, data) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await examsService.remove(req.userId as string, req.params.id as string);
    res.json({ message: 'امتحان حذف شد' });
  }),
);

router.post(
  '/:id/items',
  asyncHandler(async (req, res) => {
    const data = readinessItemSchema.parse(req.body);
    res.status(201).json({ item: await examsService.addItem(req.userId as string, req.params.id as string, data) });
  }),
);

router.patch(
  '/items/:itemId',
  asyncHandler(async (req, res) => {
    const { isDone } = req.body as { isDone?: boolean };
    if (typeof isDone !== 'boolean') {
      res.status(400).json({ message: 'isDone باید boolean باشد' });
      return;
    }
    res.json({ item: await examsService.toggleItem(req.userId as string, req.params.itemId as string, isDone) });
  }),
);

router.delete(
  '/items/:itemId',
  asyncHandler(async (req, res) => {
    await examsService.removeItem(req.userId as string, req.params.itemId as string);
    res.json({ message: 'مبحث حذف شد' });
  }),
);

export default router;
