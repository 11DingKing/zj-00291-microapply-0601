import { Router } from 'express';
import { College } from '../models/College';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const colleges = await College.find().sort({ code: 1 });
    res.status(200).json({
      success: true,
      count: colleges.length,
      data: colleges
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { code, name } = req.body;
    
    if (!code || !name) {
      throw new AppError('学院编码和名称不能为空', 400);
    }
    
    const exists = await College.findOne({ code });
    if (exists) {
      throw new AppError('学院编码已存在', 400);
    }
    
    const college = new College({ code, name });
    await college.save();
    
    res.status(201).json({
      success: true,
      message: '学院创建成功',
      data: college
    });
  } catch (error) {
    next(error);
  }
});

export default router;
