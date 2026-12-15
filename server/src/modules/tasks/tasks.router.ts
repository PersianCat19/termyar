import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../common/async-handler';
import { subtaskSchema, taskSchema, taskUpdateSchema, tasksService } from './tasks.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filters = {
      status: req.query.status as string | undefined,
      courseId: req.query.courseId as string | undefined,
      priority: req.query.priority as string | undefined,
      from: req.query.from ? new Date(String(req.query.from)) : undefined,
      to: req.query.to ? new Date(String(req.query.to)) : undefined,
    };
    res.json({ tasks: await tasksService.list(req.userId as string, filters) });
  }),
);

router.get(
  '/today',
  asyncHandler(async (req, res) => {
    res.json({ tasks: await tasksService.today(req.userId as string) });
  }),
);

router.get(
  '/upcoming',
  asyncHandler(async (req, res) => {
    const days = Number(req.query.days) || 7;
    res.json({ tasks: await tasksService.upcoming(req.userId as string, days) });
  }),
);

router.post(
  '/course/:courseId',
  asyncHandler(async (req, res) => {
    const data = taskSchema.parse(req.body);
    res.status(201).json({ task: await tasksService.create(req.userId as string, req.params.courseId as string, data) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json({ task: await tasksService.get(req.userId as string, req.params.id as string) });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = taskUpdateSchema.parse(req.body);
    res.json({ task: await tasksService.update(req.userId as string, req.params.id as string, data) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await tasksService.remove(req.userId as string, req.params.id as string);
    res.json({ message: 'تکلیف حذف شد' });
  }),
);

router.post(
  '/:id/subtasks',
  asyncHandler(async (req, res) => {
    const data = subtaskSchema.parse(req.body);
    res.status(201).json({ subtask: await tasksService.addSubtask(req.userId as string, req.params.id as string, data) });
  }),
);

router.patch(
  '/subtasks/:subtaskId',
  asyncHandler(async (req, res) => {
    const { isDone } = (req.body ?? {}) as { isDone?: boolean };
    if (typeof isDone !== 'boolean') {
      res.status(400).json({ message: 'isDone باید boolean باشد' });
      return;
    }
    res.json({ subtask: await tasksService.toggleSubtask(req.userId as string, req.params.subtaskId as string, isDone) });
  }),
);

router.delete(
  '/subtasks/:subtaskId',
  asyncHandler(async (req, res) => {
    await tasksService.removeSubtask(req.userId as string, req.params.subtaskId as string);
    res.json({ message: 'زیرکار حذف شد' });
  }),
);

export default router;
