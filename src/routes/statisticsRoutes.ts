import { Router } from 'express';
import * as statisticsController from '../controllers/statisticsController';

const router = Router();

router.get('/overview', statisticsController.getOverallStatistics);
router.get('/by-college', statisticsController.getCollegeStatistics);
router.get('/catalog', statisticsController.getMicroMajorCatalog);
router.get('/dashboard', statisticsController.getDashboard);

export default router;
