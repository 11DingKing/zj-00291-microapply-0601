import { Request, Response, NextFunction } from 'express';
import * as statisticsService from '../services/statisticsService';

export const getCollegeStatistics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statisticsService.getCollegeStatistics();
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const getOverallStatistics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await statisticsService.getOverallStatistics();
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const getMicroMajorCatalog = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const catalog = await statisticsService.getMicroMajorCatalog();
    res.status(200).json({
      success: true,
      count: catalog.length,
      data: catalog
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboard = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [overallStats, collegeStats, catalog] = await Promise.all([
      statisticsService.getOverallStatistics(),
      statisticsService.getCollegeStatistics(),
      statisticsService.getMicroMajorCatalog()
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        overview: overallStats,
        byCollege: collegeStats,
        approvedCatalog: catalog
      }
    });
  } catch (error) {
    next(error);
  }
};
