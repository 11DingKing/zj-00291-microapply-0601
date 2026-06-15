import { Request, Response, NextFunction } from 'express';
import * as microMajorService from '../services/microMajorService';
import { ReviewLevel } from '../types';
import { AppError } from '../middleware/errorHandler';

export const departmentReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { approved, reviewer, comment } = req.body;
    
    if (approved === undefined) {
      throw new AppError('审核结果不能为空', 400);
    }
    if (!reviewer) {
      throw new AppError('审核人不能为空', 400);
    }
    
    const microMajor = await microMajorService.reviewMicroMajor(
      id,
      ReviewLevel.DEPARTMENT,
      approved,
      reviewer,
      comment || ''
    );
    
    if (!microMajor) {
      throw new AppError('微专业不存在', 404);
    }
    
    const message = approved
      ? '院级初审通过，已提交校级复核'
      : '院级初审未通过，已退回修改';
    
    res.status(200).json({
      success: true,
      message,
      data: microMajor
    });
  } catch (error) {
    next(error);
  }
};

export const universityReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { approved, reviewer, comment } = req.body;
    
    if (approved === undefined) {
      throw new AppError('审核结果不能为空', 400);
    }
    if (!reviewer) {
      throw new AppError('审核人不能为空', 400);
    }
    
    const microMajor = await microMajorService.reviewMicroMajor(
      id,
      ReviewLevel.UNIVERSITY,
      approved,
      reviewer,
      comment || ''
    );
    
    if (!microMajor) {
      throw new AppError('微专业不存在', 404);
    }
    
    const message = approved
      ? '校级复核通过，微专业已正式立项'
      : '校级复核未通过，已退回院级重审';
    
    res.status(200).json({
      success: true,
      message,
      data: microMajor
    });
  } catch (error) {
    next(error);
  }
};
