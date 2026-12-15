import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../common/async-handler';
import { reportsService } from './reports.service';

export const reportsRouter = Router();

reportsRouter.use(requireAuth);

reportsRouter.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const termId = typeof req.query.termId === 'string' && req.query.termId.length > 0 ? req.query.termId : undefined;
    const data = await reportsService.overview(req.userId as string, termId);
    if (!data) {
      res.status(404).json({ message: 'ترمی برای گزارش وجود ندارد' });
      return;
    }
    res.json(data);
  }),
);
