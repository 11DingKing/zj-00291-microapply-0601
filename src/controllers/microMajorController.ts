import { Request, Response, NextFunction } from "express";
import * as microMajorService from "../services/microMajorService";
import { MicroMajorStatus } from "../types";
import { AppError } from "../middleware/errorHandler";

export const createMicroMajor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const microMajor = await microMajorService.createMicroMajor(req.body);
    res.status(201).json({
      success: true,
      message: "微专业创建成功",
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};

export const getMicroMajor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const microMajor = await microMajorService.getMicroMajorById(id);

    if (!microMajor) {
      throw new AppError("微专业不存在", 404);
    }

    res.status(200).json({
      success: true,
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};

export const getMicroMajors = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, departmentId } = req.query;
    const filters: { status?: MicroMajorStatus; departmentId?: string } = {};

    if (status) filters.status = status as MicroMajorStatus;
    if (departmentId) filters.departmentId = departmentId as string;

    const microMajors = await microMajorService.getAllMicroMajors(filters);

    res.status(200).json({
      success: true,
      count: microMajors.length,
      data: microMajors,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMicroMajor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const microMajor = await microMajorService.updateMicroMajor(id, req.body);

    if (!microMajor) {
      throw new AppError("微专业不存在", 404);
    }

    res.status(200).json({
      success: true,
      message: "微专业更新成功",
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};

export const submitForReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const microMajor = await microMajorService.submitForReview(id);

    if (!microMajor) {
      throw new AppError("微专业不存在", 404);
    }

    res.status(200).json({
      success: true,
      message: "已提交校外专家论证",
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};

export const suspendMicroMajor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { reviewer, comment } = req.body;

    if (!reviewer) {
      throw new AppError("审核人不能为空", 400);
    }

    const microMajor = await microMajorService.suspendMicroMajor(
      id,
      reviewer,
      comment || "",
    );

    if (!microMajor) {
      throw new AppError("微专业不存在", 404);
    }

    res.status(200).json({
      success: true,
      message: "微专业已停办",
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEnrollment = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { enrollCount } = req.body;

    if (enrollCount === undefined || enrollCount < 0) {
      throw new AppError("报名人数必须是非负整数", 400);
    }

    const microMajor = await microMajorService.updateEnrollment(
      id,
      enrollCount,
    );

    if (!microMajor) {
      throw new AppError("微专业不存在", 404);
    }

    const totalCapacity =
      microMajor.quota.maxClasses * microMajor.quota.capacityPerClass;
    const message =
      microMajor.quota.currentEnrolled >= totalCapacity
        ? `报名成功，当前已达容量上限 ${totalCapacity} 人，超出部分 ${microMajor.quota.waitlistCount} 人已转入下一期`
        : `报名成功，当前报名人数 ${microMajor.quota.currentEnrolled} 人`;

    res.status(200).json({
      success: true,
      message,
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};
