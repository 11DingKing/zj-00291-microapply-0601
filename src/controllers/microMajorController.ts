import { Request, Response, NextFunction } from "express";
import * as microMajorService from "../services/microMajorService";
import { MicroMajorStatus, IMicroMajor } from "../types";
import { AppError } from "../middleware/errorHandler";
import { IMicroMajorDocument } from "../models/MicroMajor";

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
    const { status, departmentId, includeSuspended } = req.query;
    const filters: {
      status?: MicroMajorStatus;
      departmentId?: string;
      includeSuspended?: boolean;
    } = {};

    if (status) filters.status = status as MicroMajorStatus;
    if (departmentId) filters.departmentId = departmentId as string;
    if (includeSuspended === "true") filters.includeSuspended = true;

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

    const enrollResult = (microMajor as any)._enrollResult;
    const totalCapacity =
      microMajor.quota.maxClasses * microMajor.quota.capacityPerClass;

    let message = "";
    if (enrollResult.enrollForNext > 0) {
      message = `报名成功：本期录取 ${enrollResult.enrollForCurrent} 人（已达容量上限 ${totalCapacity} 人），剩余 ${enrollResult.enrollForNext} 人已自动转入下一期。当前下一期预报名 ${microMajor.quota.nextCohortEnrolled} 人`;
    } else {
      message = `报名成功：本期录取 ${enrollResult.enrollForCurrent} 人，当前报名 ${microMajor.quota.currentEnrolled} 人，剩余容量 ${totalCapacity - microMajor.quota.currentEnrolled} 人`;
    }

    const doc = microMajor as unknown as IMicroMajorDocument;
    res.status(200).json({
      success: true,
      message,
      data: {
        ...(doc.toObject ? doc.toObject() : microMajor),
        enrollResult,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const startNewCohort = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { operator } = req.body;

    if (!operator) {
      throw new AppError("操作人不能为空", 400);
    }

    const microMajor = await microMajorService.startNewCohort(id, operator);

    if (!microMajor) {
      throw new AppError("微专业不存在", 404);
    }

    const totalCapacity =
      microMajor.quota.maxClasses * microMajor.quota.capacityPerClass;

    res.status(200).json({
      success: true,
      message: `新期开班成功，当前报名 ${microMajor.quota.currentEnrolled}/${totalCapacity} 人，下一期预报名 ${microMajor.quota.nextCohortEnrolled} 人`,
      data: microMajor,
    });
  } catch (error) {
    next(error);
  }
};
