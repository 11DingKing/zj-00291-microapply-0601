import { Request, Response, NextFunction } from 'express';
import * as microMajorService from '../services/microMajorService';
import { AppError } from '../middleware/errorHandler';

export const addCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { course, operator, semester, remark } = req.body;
    
    if (!course) {
      throw new AppError('课程信息不能为空', 400);
    }
    if (!operator) {
      throw new AppError('操作人不能为空', 400);
    }
    if (!semester) {
      throw new AppError('学期不能为空', 400);
    }
    
    const microMajor = await microMajorService.addCourse(
      id,
      course,
      operator,
      semester,
      remark
    );
    
    if (!microMajor) {
      throw new AppError('微专业不存在', 404);
    }
    
    res.status(200).json({
      success: true,
      message: '课程添加成功，修订记录已保存',
      data: microMajor
    });
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, courseCode } = req.params;
    const { courseData, operator, semester, remark } = req.body;
    
    if (!courseData) {
      throw new AppError('课程更新信息不能为空', 400);
    }
    if (!operator) {
      throw new AppError('操作人不能为空', 400);
    }
    if (!semester) {
      throw new AppError('学期不能为空', 400);
    }
    
    const microMajor = await microMajorService.updateCourse(
      id,
      courseCode,
      courseData,
      operator,
      semester,
      remark
    );
    
    if (!microMajor) {
      throw new AppError('微专业不存在', 404);
    }
    
    res.status(200).json({
      success: true,
      message: '课程更新成功，修订记录已保存',
      data: microMajor
    });
  } catch (error) {
    next(error);
  }
};

export const removeCourse = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, courseCode } = req.params;
    const { operator, semester, remark } = req.body;
    
    if (!operator) {
      throw new AppError('操作人不能为空', 400);
    }
    if (!semester) {
      throw new AppError('学期不能为空', 400);
    }
    
    const microMajor = await microMajorService.removeCourse(
      id,
      courseCode,
      operator,
      semester,
      remark
    );
    
    if (!microMajor) {
      throw new AppError('微专业不存在', 404);
    }
    
    res.status(200).json({
      success: true,
      message: '课程移除成功，修订记录已保存',
      data: microMajor
    });
  } catch (error) {
    next(error);
  }
};

export const getRevisionHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const history = await microMajorService.getRevisionHistory(id);
    
    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};
