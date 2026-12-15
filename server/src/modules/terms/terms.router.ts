import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middlewares/auth';
import { ApiError } from '../../utils/api-error';
import { asyncHandler } from '../../common/async-handler';
import { termsService, termSchema, termUpdateSchema } from './terms.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json({ terms: await termsService.list(req.userId as string) });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = termSchema.parse(req.body);
    res.status(201).json({ term: await termsService.create(req.userId as string, data) });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = termUpdateSchema.parse(req.body);
    res.json({ term: await termsService.update(req.userId as string, req.params.id as string, data) });
  }),
);

router.post(
  '/:id/activate',
  asyncHandler(async (req, res) => {
    await termsService.activate(req.userId as string, req.params.id as string);
    res.json({ message: 'ترم فعال شد' });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await termsService.remove(req.userId as string, req.params.id as string);
    res.json({ message: 'ترم حذف شد' });
  }),
);

export default router;
