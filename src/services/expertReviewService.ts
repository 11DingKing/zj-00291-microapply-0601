import { ExpertReviewSession } from "../models/ExpertReviewSession";
import { MicroMajor } from "../models/MicroMajor";
import { ExternalExpert } from "../models/ExternalExpert";
import {
  IExpertReviewSession,
  ExpertReviewStatus,
  IScoringCriterion,
  ScoringCriterionKey,
  IExpertScoreItem,
  IExpertScore,
  MicroMajorStatus,
  IExpertReviewSummary,
} from "../types";
import { AppError } from "../middleware/errorHandler";
import { checkStatusTransition } from "../middleware/statusFlow";

const DEFAULT_CRITERIA: IScoringCriterion[] = [
  {
    key: ScoringCriterionKey.FIELD_DIRECTION,
    name: "领域方向",
    maxScore: 100,
    weight: 0.3,
    description: "方案聚焦领域的前沿性、战略契合度与学科交叉深度",
  },
  {
    key: ScoringCriterionKey.COURSE_GROUP,
    name: "课程群设置",
    maxScore: 100,
    weight: 0.4,
    description: "课程体系的逻辑完整性、跨学科融合度与实践教学占比",
  },
  {
    key: ScoringCriterionKey.EMPLOYMENT_TREND,
    name: "就业风口",
    maxScore: 100,
    weight: 0.3,
    description: "目标就业赛道的市场需求、增长潜力与岗位薪酬水平",
  },
];

const validateCriteriaWeightSum = (criteria: IScoringCriterion[]): void => {
  const weightSum = criteria.reduce((sum, c) => sum + c.weight, 0);
  if (Math.abs(weightSum - 1) > 0.001) {
    throw new AppError(
      `评分项权重之和必须等于1，当前为 ${weightSum.toFixed(3)}`,
      400,
    );
  }
};

const validateExpertsWeightSum = (experts: { weight: number }[]): void => {
  if (experts.length === 0) return;
  const weightSum = experts.reduce((sum, e) => sum + e.weight, 0);
  if (weightSum <= 0) {
    throw new AppError("参会专家权重之和必须大于0", 400);
  }
};

const calculateExpertWeightedScore = (
  scoreItems: IExpertScoreItem[],
  criteria: IScoringCriterion[],
  expertWeight: number,
): number => {
  let expertRawScore = 0;
  for (const item of scoreItems) {
    const criterion = criteria.find((c) => c.key === item.criterionKey);
    if (!criterion) {
      throw new AppError(`未知评分项：${item.criterionKey}`, 400);
    }
    if (item.score < 0 || item.score > criterion.maxScore) {
      throw new AppError(
        `${criterion.name} 评分 ${item.score} 超出范围 [0, ${criterion.maxScore}]`,
        400,
      );
    }
    const normalized = item.maxScore > 0 ? item.score / item.maxScore : 0;
    expertRawScore += normalized * criterion.weight;
  }
  return expertRawScore * expertWeight;
};

const calculateTotalWeightedScore = (
  scores: IExpertScore[],
): number | undefined => {
  if (scores.length === 0) return undefined;

  const totalWeight = scores.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight <= 0) return undefined;

  const rawSum = scores.reduce((sum, s) => {
    return sum + s.weightedScore;
  }, 0);

  return Math.round((rawSum / totalWeight) * 10000) / 100;
};

const buildSummary = (session: any): IExpertReviewSummary => {
  return {
    sessionId: session._id as string,
    sessionName: session.sessionName,
    totalWeightedScore: session.totalWeightedScore,
    passThreshold: session.passThreshold,
    passed: session.passed,
    status: session.status,
    completedAt: session.completedAt,
    expertCount: session.experts.length,
    scoredCount: session.scores.length,
  };
};

export const createSession = async (
  microMajorId: string,
  data: {
    sessionName: string;
    sessionDate?: Date;
    location?: string;
    passThreshold?: number;
    criteria?: IScoringCriterion[];
    createdBy: string;
  },
): Promise<IExpertReviewSession> => {
  if (!data.sessionName || !data.sessionName.trim()) {
    throw new AppError("论证场次名称不能为空", 400);
  }
  if (!data.createdBy || !data.createdBy.trim()) {
    throw new AppError("创建人不能为空", 400);
  }

  const microMajor = await MicroMajor.findById(microMajorId);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (microMajor.status !== MicroMajorStatus.PENDING_EXPERT_REVIEW) {
    throw new AppError(
      `当前微专业状态为「${microMajor.status}」，不可创建论证场次`,
      400,
    );
  }

  const existingActive = await ExpertReviewSession.findOne({
    microMajorId,
    status: { $ne: ExpertReviewStatus.COMPLETED },
  });
  if (existingActive) {
    throw new AppError(
      `该微专业已有进行中的论证场次「${existingActive.sessionName}」，请先完成或废弃`,
      400,
    );
  }

  const criteria =
    data.criteria && data.criteria.length > 0
      ? data.criteria
      : DEFAULT_CRITERIA;
  validateCriteriaWeightSum(criteria);

  const passThreshold =
    data.passThreshold !== undefined ? data.passThreshold : 70;
  if (passThreshold < 0 || passThreshold > 100) {
    throw new AppError("通过分数线必须在0-100之间", 400);
  }

  const session = new ExpertReviewSession({
    microMajorId,
    microMajorCode: microMajor.code,
    microMajorName: microMajor.name,
    sessionName: data.sessionName.trim(),
    sessionDate: data.sessionDate,
    location: data.location?.trim(),
    status: ExpertReviewStatus.DRAFT,
    passThreshold,
    criteria,
    experts: [],
    scores: [],
    createdBy: data.createdBy.trim(),
  });

  return await session.save();
};

export const getSessionById = async (
  id: string,
): Promise<IExpertReviewSession | null> => {
  return await ExpertReviewSession.findById(id);
};

export const getSessionsByMicroMajor = async (
  microMajorId: string,
): Promise<IExpertReviewSession[]> => {
  return await ExpertReviewSession.find({ microMajorId }).sort({
    createdAt: -1,
  });
};

export const getAllSessions = async (filters?: {
  status?: ExpertReviewStatus;
  microMajorId?: string;
}): Promise<IExpertReviewSession[]> => {
  const query: Record<string, unknown> = {};
  if (filters?.status) query.status = filters.status;
  if (filters?.microMajorId) query.microMajorId = filters.microMajorId;
  return await ExpertReviewSession.find(query).sort({ createdAt: -1 });
};

export const updateSession = async (
  id: string,
  data: Partial<
    Pick<
      IExpertReviewSession,
      "sessionName" | "sessionDate" | "location" | "passThreshold" | "criteria"
    >
  >,
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(id);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.DRAFT) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅草稿状态可编辑基本信息`,
      400,
    );
  }

  const updateData: Record<string, unknown> = {};
  if (data.sessionName !== undefined) {
    updateData.sessionName = data.sessionName.trim();
  }
  if (data.sessionDate !== undefined) {
    updateData.sessionDate = data.sessionDate;
  }
  if (data.location !== undefined) {
    updateData.location = data.location?.trim();
  }
  if (data.passThreshold !== undefined) {
    if (data.passThreshold < 0 || data.passThreshold > 100) {
      throw new AppError("通过分数线必须在0-100之间", 400);
    }
    updateData.passThreshold = data.passThreshold;
  }
  if (data.criteria !== undefined) {
    if (data.criteria.length === 0) {
      throw new AppError("评分项不能为空", 400);
    }
    validateCriteriaWeightSum(data.criteria);
    updateData.criteria = data.criteria;
  }

  return await ExpertReviewSession.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

export const addExpertToSession = async (
  sessionId: string,
  expertIds: string[],
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(sessionId);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.DRAFT) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅草稿状态可增减专家`,
      400,
    );
  }

  if (!expertIds || expertIds.length === 0) {
    throw new AppError("专家ID列表不能为空", 400);
  }

  const existingExpertIds = session.experts.map((e) => e.expertId?.toString());

  const defaultWeight = 1;
  const newExperts: typeof session.experts = [];

  for (const eid of expertIds) {
    if (existingExpertIds.includes(eid)) continue;
    const expert = await ExternalExpert.findById(eid);
    if (!expert) {
      throw new AppError(`专家ID ${eid} 不存在`, 404);
    }
    newExperts.push({
      expertId: expert._id as any,
      expertName: expert.name,
      expertTitle: expert.title,
      expertOrganization: expert.organization,
      weight: defaultWeight,
    });
  }

  const updatedExperts = [...session.experts, ...newExperts];
  validateExpertsWeightSum(updatedExperts);

  return await ExpertReviewSession.findByIdAndUpdate(
    sessionId,
    { experts: updatedExperts },
    { new: true, runValidators: true },
  );
};

export const removeExpertFromSession = async (
  sessionId: string,
  expertId: string,
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(sessionId);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.DRAFT) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅草稿状态可增减专家`,
      400,
    );
  }

  const alreadyScored = session.scores.some(
    (s) => s.expertId?.toString() === expertId,
  );
  if (alreadyScored) {
    throw new AppError("该专家已提交评分，不可移除", 400);
  }

  const updatedExperts = session.experts.filter(
    (e) => e.expertId?.toString() !== expertId,
  );

  return await ExpertReviewSession.findByIdAndUpdate(
    sessionId,
    { experts: updatedExperts },
    { new: true, runValidators: true },
  );
};

export const updateExpertWeight = async (
  sessionId: string,
  expertId: string,
  weight: number,
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(sessionId);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.DRAFT) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅草稿状态可调整专家权重`,
      400,
    );
  }

  if (weight < 0 || weight > 1) {
    throw new AppError("专家权重必须在0-1之间", 400);
  }

  const updatedExperts = session.experts.map((e) => {
    if (e.expertId?.toString() === expertId) {
      return { ...e, weight };
    }
    return e;
  });

  const found = updatedExperts.some((e) => e.expertId?.toString() === expertId);
  if (!found) {
    throw new AppError("该专家不在本次论证名单中", 404);
  }

  validateExpertsWeightSum(updatedExperts);

  return await ExpertReviewSession.findByIdAndUpdate(
    sessionId,
    { experts: updatedExperts },
    { new: true, runValidators: true },
  );
};

export const startSession = async (
  sessionId: string,
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(sessionId);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.DRAFT) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅草稿可启动评分`,
      400,
    );
  }

  if (session.experts.length < 3) {
    throw new AppError("论证专家不少于3位方可启动评分", 400);
  }

  return await ExpertReviewSession.findByIdAndUpdate(
    sessionId,
    { status: ExpertReviewStatus.IN_PROGRESS },
    { new: true },
  );
};

export const submitExpertScore = async (
  sessionId: string,
  expertId: string,
  scoreItems: IExpertScoreItem[],
  comment: string,
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(sessionId);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.IN_PROGRESS) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅评分中状态可提交评分`,
      400,
    );
  }

  const sessionExpert = session.experts.find(
    (e) => e.expertId?.toString() === expertId,
  );
  if (!sessionExpert) {
    throw new AppError("您不在本次论证的专家名单中", 403);
  }

  const existingScore = session.scores.find(
    (s) => s.expertId?.toString() === expertId,
  );
  if (existingScore) {
    throw new AppError("您已提交本次论证评分，不可重复提交", 400);
  }

  if (scoreItems.length !== session.criteria.length) {
    throw new AppError(
      `评分项数量不匹配，应为 ${session.criteria.length} 项`,
      400,
    );
  }

  for (const criterion of session.criteria) {
    const item = scoreItems.find((s) => s.criterionKey === criterion.key);
    if (!item) {
      throw new AppError(`缺少评分项：${criterion.name}`, 400);
    }
  }

  const weightedScore = calculateExpertWeightedScore(
    scoreItems,
    session.criteria,
    sessionExpert.weight,
  );

  const expertScore: IExpertScore = {
    expertId: sessionExpert.expertId as any,
    expertName: sessionExpert.expertName,
    expertTitle: sessionExpert.expertTitle,
    expertOrganization: sessionExpert.expertOrganization,
    weight: sessionExpert.weight,
    scoreItems,
    comment: comment?.trim() || "",
    weightedScore,
    scoredAt: new Date(),
  };

  const updatedScores = [...session.scores, expertScore];
  const intermediateTotal = calculateTotalWeightedScore(updatedScores);

  return await ExpertReviewSession.findByIdAndUpdate(
    sessionId,
    {
      scores: updatedScores,
      totalWeightedScore: intermediateTotal,
    } as any,
    { new: true },
  );
};

export const completeSession = async (
  sessionId: string,
): Promise<IExpertReviewSession | null> => {
  const session = await ExpertReviewSession.findById(sessionId);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status !== ExpertReviewStatus.IN_PROGRESS) {
    throw new AppError(
      `当前场次状态为「${session.status}」，仅评分中状态可结束`,
      400,
    );
  }

  if (session.scores.length < session.experts.length) {
    throw new AppError(
      `仍有 ${session.experts.length - session.scores.length} 位专家未提交评分，需全部完成后方可结束`,
      400,
    );
  }

  const totalWeightedScore = calculateTotalWeightedScore(session.scores);
  if (totalWeightedScore === undefined) {
    throw new AppError("计算论证总分失败", 500);
  }

  const passed = totalWeightedScore >= session.passThreshold;
  const completedAt = new Date();

  const microMajor = await MicroMajor.findById(session.microMajorId);
  if (!microMajor) {
    throw new AppError("关联微专业不存在", 404);
  }

  const targetStatus = passed
    ? MicroMajorStatus.PENDING_DEPARTMENT_REVIEW
    : MicroMajorStatus.DRAFT;

  checkStatusTransition(microMajor.status, targetStatus);

  const summary: IExpertReviewSummary = {
    sessionId: session._id as string,
    sessionName: session.sessionName,
    totalWeightedScore,
    passThreshold: session.passThreshold,
    passed,
    status: ExpertReviewStatus.COMPLETED,
    completedAt,
    expertCount: session.experts.length,
    scoredCount: session.scores.length,
  };

  await MicroMajor.findByIdAndUpdate(session.microMajorId, {
    status: targetStatus,
    expertReviewSummary: summary,
  } as any);

  return await ExpertReviewSession.findByIdAndUpdate(
    sessionId,
    {
      status: ExpertReviewStatus.COMPLETED,
      totalWeightedScore,
      passed,
      completedAt,
    } as any,
    { new: true },
  );
};

export const deleteSession = async (id: string): Promise<void> => {
  const session = await ExpertReviewSession.findById(id);
  if (!session) {
    throw new AppError("论证场次不存在", 404);
  }

  if (session.status === ExpertReviewStatus.COMPLETED) {
    throw new AppError("已完成的论证场次不可删除", 400);
  }

  if (session.scores.length > 0) {
    throw new AppError("已有专家评分的场次不可删除，请先确认", 400);
  }

  await ExpertReviewSession.findByIdAndDelete(id);
};
