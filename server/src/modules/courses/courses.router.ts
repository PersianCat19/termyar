import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../common/async-handler';
import { coursesService, courseSchema, courseUpdateSchema } from './courses.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/active',
  asyncHandler(async (req, res) => {
    res.json({ courses: await coursesService.listByActiveTerm(req.userId as string) });
  }),
);

router.get(
  '/term/:termId',
  asyncHandler(async (req, res) => {
    res.json({ courses: await coursesService.listByTerm(req.userId as string, req.params.termId as string) });
  }),
);

router.post(
  '/term/:termId',
  asyncHandler(async (req, res) => {
    const data = courseSchema.parse(req.body);
    res.status(201).json({ course: await coursesService.create(req.userId as string, req.params.termId as string, data) });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json(await coursesService.detail(req.userId as string, req.params.id as string));
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = courseUpdateSchema.parse(req.body);
    res.json({ course: await coursesService.update(req.userId as string, req.params.id as string, data) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await coursesService.remove(req.userId as string, req.params.id as string);
    res.json({ message: 'درس حذف شد' });
  }),
);

export default router;
