import { Request, Response, NextFunction } from "express";
import * as expertReviewService from "../services/expertReviewService";
import { AppError } from "../middleware/errorHandler";
import { ExpertReviewStatus, IExpertScoreItem } from "../types";

export const createSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { microMajorId } = req.params;
    const session = await expertReviewService.createSession(
      microMajorId,
      req.body,
    );
    res.status(201).json({
      success: true,
      message: "论证场次创建成功",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const getSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const session = await expertReviewService.getSessionById(id);
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const getSessionsByMicroMajor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { microMajorId } = req.params;
    const sessions =
      await expertReviewService.getSessionsByMicroMajor(microMajorId);
    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSessions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status, microMajorId } = req.query;
    const filters = {
      status: status as ExpertReviewStatus | undefined,
      microMajorId: microMajorId as string | undefined,
    };
    const sessions = await expertReviewService.getAllSessions(filters);
    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const session = await expertReviewService.updateSession(id, req.body);
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "论证场次已更新",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const addExpertsToSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { expertIds } = req.body;
    if (!expertIds || !Array.isArray(expertIds) || expertIds.length === 0) {
      throw new AppError("expertIds 必须为非空数组", 400);
    }
    const session = await expertReviewService.addExpertToSession(id, expertIds);
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "专家已添加到论证会场",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const removeExpertFromSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, expertId } = req.params;
    const session = await expertReviewService.removeExpertFromSession(
      id,
      expertId,
    );
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "专家已从论证会场移除",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const updateExpertWeight = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, expertId } = req.params;
    const { weight } = req.body;
    if (weight === undefined || typeof weight !== "number") {
      throw new AppError("weight 必须为数字", 400);
    }
    const session = await expertReviewService.updateExpertWeight(
      id,
      expertId,
      weight,
    );
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "专家权重已更新",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const startSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const session = await expertReviewService.startSession(id);
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "论证会已启动，专家可开始评分",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const submitScore = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, expertId } = req.params;
    const { scoreItems, comment } = req.body;
    if (!scoreItems || !Array.isArray(scoreItems)) {
      throw new AppError("scoreItems 必须为评分项数组", 400);
    }
    const session = await expertReviewService.submitExpertScore(
      id,
      expertId,
      scoreItems as IExpertScoreItem[],
      comment || "",
    );
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "专家评分已提交",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const completeSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const session = await expertReviewService.completeSession(id);
    if (!session) {
      throw new AppError("论证场次不存在", 404);
    }
    const message = session.passed
      ? `论证通过（总分 ${session.totalWeightedScore} ≥ 分数线 ${session.passThreshold}），已进入院级初审`
      : `论证未通过（总分 ${session.totalWeightedScore} < 分数线 ${session.passThreshold}），已退回院系修改`;
    res.status(200).json({
      success: true,
      message,
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSession = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    await expertReviewService.deleteSession(id);
    res.status(200).json({
      success: true,
      message: "论证场次已删除",
    });
  } catch (error) {
    next(error);
  }
};
