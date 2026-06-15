import { Request, Response, NextFunction } from "express";
import * as expertService from "../services/externalExpertService";
import { AppError } from "../middleware/errorHandler";

export const createExpert = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const expert = await expertService.createExpert(req.body);
    res.status(201).json({
      success: true,
      message: "校外专家创建成功",
      data: expert,
    });
  } catch (error) {
    next(error);
  }
};

export const getExpert = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const expert = await expertService.getExpertById(id);
    if (!expert) {
      throw new AppError("专家不存在", 404);
    }
    res.status(200).json({
      success: true,
      data: expert,
    });
  } catch (error) {
    next(error);
  }
};

export const getExperts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { field, organization, keyword } = req.query;
    const filters = {
      field: field as string | undefined,
      organization: organization as string | undefined,
      keyword: keyword as string | undefined,
    };
    const experts = await expertService.getAllExperts(filters);
    res.status(200).json({
      success: true,
      count: experts.length,
      data: experts,
    });
  } catch (error) {
    next(error);
  }
};

export const updateExpert = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const expert = await expertService.updateExpert(id, req.body);
    if (!expert) {
      throw new AppError("专家不存在", 404);
    }
    res.status(200).json({
      success: true,
      message: "专家信息更新成功",
      data: expert,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteExpert = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    await expertService.deleteExpert(id);
    res.status(200).json({
      success: true,
      message: "专家已删除",
    });
  } catch (error) {
    next(error);
  }
};
