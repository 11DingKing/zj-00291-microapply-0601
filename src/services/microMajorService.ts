import { MicroMajor } from "../models/MicroMajor";
import {
  IMicroMajor,
  MicroMajorStatus,
  ReviewLevel,
  ICourse,
  IReviewRecord,
} from "../types";
import {
  checkStatusTransition,
  canModifyCourses,
  canSubmitExpertReview,
} from "../middleware/statusFlow";
import { AppError } from "../middleware/errorHandler";

export const createMicroMajor = async (
  data: Partial<IMicroMajor>,
): Promise<IMicroMajor> => {
  const microMajor = new MicroMajor({
    ...data,
    status: MicroMajorStatus.DRAFT,
    reviewRecords: [],
    revisionRecords: [],
  });
  return await microMajor.save();
};

export const getMicroMajorById = async (
  id: string,
): Promise<IMicroMajor | null> => {
  return await MicroMajor.findById(id);
};

export const getMicroMajorByCode = async (
  code: string,
): Promise<IMicroMajor | null> => {
  return await MicroMajor.findOne({ code });
};

export const getAllMicroMajors = async (filters?: {
  status?: MicroMajorStatus;
  departmentId?: string;
  includeSuspended?: boolean;
}): Promise<IMicroMajor[]> => {
  const query: Record<string, unknown> = {};
  if (filters?.status) {
    query.status = filters.status;
  } else if (!filters?.includeSuspended) {
    query.status = { $ne: MicroMajorStatus.SUSPENDED };
  }
  if (filters?.departmentId) query.departmentId = filters.departmentId;
  return await MicroMajor.find(query).sort({ createdAt: -1 });
};

export const updateMicroMajor = async (
  id: string,
  data: Partial<IMicroMajor>,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (data.status !== undefined) {
    if (data.status === microMajor.status) {
      delete (data as any).status;
    } else {
      throw new AppError(
        `状态不允许通过更新接口直接修改（当前：${microMajor.status} → 请求：${data.status}），请使用审批流程接口`,
        400,
      );
    }
  }

  const { reviewRecords, revisionRecords, ...safeData } = data as any;

  if (microMajor.status !== MicroMajorStatus.DRAFT) {
    const allowedFields = ["quota"];
    const requestedFields = Object.keys(safeData);
    const illegalFields = requestedFields.filter(
      (f) => !allowedFields.includes(f),
    );
    if (illegalFields.length > 0) {
      throw new AppError(
        `当前状态为「${microMajor.status}」，仅允许修改以下字段：${allowedFields.join("、")}，不允许修改：${illegalFields.join("、")}`,
        400,
      );
    }
  }

  return await MicroMajor.findByIdAndUpdate(id, safeData, {
    new: true,
    runValidators: true,
  });
};

export const submitForReview = async (
  id: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (!canSubmitExpertReview(microMajor.status)) {
    throw new AppError(
      `当前状态为「${microMajor.status}」，不允许提交论证`,
      400,
    );
  }

  checkStatusTransition(
    microMajor.status,
    MicroMajorStatus.PENDING_EXPERT_REVIEW,
  );

  if (!microMajor.courses || microMajor.courses.length === 0) {
    throw new AppError("提交论证前必须至少设置一门课程", 400);
  }

  if (microMajor.totalCredits < 10) {
    throw new AppError("总学分不能少于10学分", 400);
  }

  return await MicroMajor.findByIdAndUpdate(
    id,
    { status: MicroMajorStatus.PENDING_EXPERT_REVIEW },
    { new: true },
  );
};

export const reviewMicroMajor = async (
  id: string,
  level: ReviewLevel,
  approved: boolean,
  reviewer: string,
  comment: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  const reviewRecord: IReviewRecord = {
    level,
    reviewer,
    comment,
    approved,
    reviewedAt: new Date(),
  };

  let newStatus: MicroMajorStatus = microMajor.status;

  if (level === ReviewLevel.DEPARTMENT) {
    if (microMajor.status !== MicroMajorStatus.PENDING_DEPARTMENT_REVIEW) {
      throw new AppError("当前状态不允许院级审核", 400);
    }
    if (approved) {
      newStatus = MicroMajorStatus.PENDING_UNIVERSITY_REVIEW;
    } else {
      newStatus = MicroMajorStatus.DRAFT;
    }
  } else if (level === ReviewLevel.UNIVERSITY) {
    if (microMajor.status !== MicroMajorStatus.PENDING_UNIVERSITY_REVIEW) {
      throw new AppError("当前状态不允许校级复核", 400);
    }
    if (approved) {
      newStatus = MicroMajorStatus.APPROVED;
    } else {
      newStatus = MicroMajorStatus.PENDING_DEPARTMENT_REVIEW;
    }
  }

  return await MicroMajor.findByIdAndUpdate(
    id,
    {
      status: newStatus,
      $push: { reviewRecords: reviewRecord },
      ...(newStatus === MicroMajorStatus.APPROVED && {
        approvedAt: new Date(),
      }),
    } as any,
    { new: true },
  );
};

export const suspendMicroMajor = async (
  id: string,
  reviewer: string,
  comment: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  checkStatusTransition(microMajor.status, MicroMajorStatus.SUSPENDED);

  const reviewRecord: IReviewRecord = {
    level: ReviewLevel.UNIVERSITY,
    reviewer,
    comment,
    approved: true,
    reviewedAt: new Date(),
  };

  return await MicroMajor.findByIdAndUpdate(
    id,
    {
      status: MicroMajorStatus.SUSPENDED,
      suspendedAt: new Date(),
      $push: { reviewRecords: reviewRecord },
    } as any,
    { new: true },
  );
};

export const addCourse = async (
  id: string,
  course: ICourse,
  operator: string,
  semester: string,
  remark?: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (!canModifyCourses(microMajor.status)) {
    throw new AppError("仅已立项的微专业可以动态调整课程", 400);
  }

  const exists = microMajor.courses.some((c) => c.code === course.code);
  if (exists) {
    throw new AppError(`课程编码 ${course.code} 已存在`, 400);
  }

  const newCourses = [...microMajor.courses, course];
  const newTotalCredits = newCourses.reduce((sum, c) => sum + c.credits, 0);

  if (newTotalCredits > 40) {
    throw new AppError("添加课程后总学分不能超过40学分", 400);
  }

  const updated = await MicroMajor.findByIdAndUpdate(
    id,
    {
      $push: {
        courses: course,
        revisionRecords: {
          semester,
          changes: [
            {
              type: "add",
              courseCode: course.code,
              courseName: course.name,
              details: `新增课程，学分${course.credits}，课时${course.hours}，主讲：${course.instructor}`,
            },
          ],
          operator,
          operatedAt: new Date(),
          remark,
        },
      },
    } as any,
    { new: true },
  );

  if (updated) {
    const calculatedCredits = updated.courses.reduce(
      (sum, c) => sum + c.credits,
      0,
    );
    await MicroMajor.updateOne(
      { _id: id },
      { $set: { totalCredits: calculatedCredits } },
    );
    updated.totalCredits = calculatedCredits;
  }

  return updated;
};

export const updateCourse = async (
  id: string,
  courseCode: string,
  courseData: Partial<ICourse>,
  operator: string,
  semester: string,
  remark?: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (!canModifyCourses(microMajor.status)) {
    throw new AppError("仅已立项的微专业可以动态调整课程", 400);
  }

  const courseIndex = microMajor.courses.findIndex(
    (c) => c.code === courseCode,
  );
  if (courseIndex === -1) {
    throw new AppError(`课程编码 ${courseCode} 不存在`, 404);
  }

  const oldCourse: ICourse = (microMajor.courses[courseIndex] as any).toObject
    ? (microMajor.courses[courseIndex] as any).toObject()
    : { ...microMajor.courses[courseIndex] };
  const newCourse = { ...oldCourse, ...courseData };
  const newCourses: ICourse[] = microMajor.courses.map((c: any, i: number) =>
    i === courseIndex ? newCourse : c.toObject ? c.toObject() : { ...c },
  );
  const newTotalCredits = newCourses.reduce(
    (sum: number, c: ICourse) => sum + c.credits,
    0,
  );
  if (newTotalCredits > 40) {
    throw new AppError("更新课程后总学分不能超过40学分", 400);
  }

  const changes: string[] = [];
  if (courseData.name && courseData.name !== oldCourse.name) {
    changes.push(`名称：${oldCourse.name} → ${courseData.name}`);
  }
  if (
    courseData.credits !== undefined &&
    courseData.credits !== oldCourse.credits
  ) {
    changes.push(`学分：${oldCourse.credits} → ${courseData.credits}`);
  }
  if (courseData.hours !== undefined && courseData.hours !== oldCourse.hours) {
    changes.push(`课时：${oldCourse.hours} → ${courseData.hours}`);
  }
  if (courseData.instructor && courseData.instructor !== oldCourse.instructor) {
    changes.push(`主讲：${oldCourse.instructor} → ${courseData.instructor}`);
  }

  const updated = await MicroMajor.findByIdAndUpdate(
    id,
    {
      $set: { [`courses.${courseIndex}`]: newCourse },
      $push: {
        revisionRecords: {
          semester,
          changes: [
            {
              type: "update",
              courseCode,
              courseName: newCourse.name,
              details: changes.join("; "),
            },
          ],
          operator,
          operatedAt: new Date(),
          remark,
        },
      },
    } as any,
    { new: true },
  );

  if (updated) {
    const calculatedCredits = updated.courses.reduce(
      (sum, c) => sum + c.credits,
      0,
    );
    await MicroMajor.updateOne(
      { _id: id },
      { $set: { totalCredits: calculatedCredits } },
    );
    updated.totalCredits = calculatedCredits;
  }

  return updated;
};

export const removeCourse = async (
  id: string,
  courseCode: string,
  operator: string,
  semester: string,
  remark?: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (!canModifyCourses(microMajor.status)) {
    throw new AppError("仅已立项的微专业可以动态调整课程", 400);
  }

  const course = microMajor.courses.find((c) => c.code === courseCode);
  if (!course) {
    throw new AppError(`课程编码 ${courseCode} 不存在`, 404);
  }

  if (microMajor.courses.length <= 1) {
    throw new AppError("至少需要保留一门课程", 400);
  }

  const newCourses = microMajor.courses.filter((c) => c.code !== courseCode);
  const newTotalCredits = newCourses.reduce((sum, c) => sum + c.credits, 0);

  if (newTotalCredits < 10) {
    throw new AppError("移除课程后总学分不能少于10学分", 400);
  }

  const updated = await MicroMajor.findByIdAndUpdate(
    id,
    {
      $pull: { courses: { code: courseCode } },
      $push: {
        revisionRecords: {
          semester,
          changes: [
            {
              type: "remove",
              courseCode,
              courseName: course.name,
              details: `移除课程，学分${course.credits}，课时${course.hours}`,
            },
          ],
          operator,
          operatedAt: new Date(),
          remark,
        },
      },
    } as any,
    { new: true },
  );

  if (updated) {
    const calculatedCredits = updated.courses.reduce(
      (sum, c) => sum + c.credits,
      0,
    );
    await MicroMajor.updateOne(
      { _id: id },
      { $set: { totalCredits: calculatedCredits } },
    );
    updated.totalCredits = calculatedCredits;
  }

  return updated;
};

export const getRevisionHistory = async (id: string) => {
  const microMajor = await MicroMajor.findById(id).select(
    "revisionRecords name code",
  );
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }
  return {
    microMajorCode: microMajor.code,
    microMajorName: microMajor.name,
    revisionRecords: microMajor.revisionRecords.sort(
      (a, b) =>
        new Date(b.operatedAt).getTime() - new Date(a.operatedAt).getTime(),
    ),
  };
};

export const updateEnrollment = async (
  id: string,
  enrollCount: number,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (microMajor.status !== MicroMajorStatus.APPROVED) {
    throw new AppError("仅已立项的微专业可以报名", 400);
  }

  const totalCapacity =
    microMajor.quota.maxClasses * microMajor.quota.capacityPerClass;
  const remainingCapacity = totalCapacity - microMajor.quota.currentEnrolled;

  let enrollForCurrent = 0;
  let enrollForNext = 0;

  if (remainingCapacity >= enrollCount) {
    enrollForCurrent = enrollCount;
  } else {
    enrollForCurrent = Math.max(0, remainingCapacity);
    enrollForNext = enrollCount - enrollForCurrent;
  }

  const updated = await MicroMajor.findOneAndUpdate(
    {
      _id: id,
      status: MicroMajorStatus.APPROVED,
      $expr: {
        $lte: [
          { $add: ["$quota.currentEnrolled", enrollForCurrent] },
          { $multiply: ["$quota.maxClasses", "$quota.capacityPerClass"] },
        ],
      },
    },
    {
      $inc: {
        "quota.currentEnrolled": enrollForCurrent,
        "quota.nextCohortEnrolled": enrollForNext,
      },
    },
    { new: true, runValidators: true },
  );

  if (!updated) {
    throw new AppError("报名失败，名额已被占用，请稍后重试", 409);
  }

  (updated as any)._enrollResult = {
    enrollForCurrent,
    enrollForNext,
    totalCapacity,
    remainingCapacity,
  };

  return updated;
};

export const startNewCohort = async (
  id: string,
  operator: string,
): Promise<IMicroMajor | null> => {
  const microMajor = await MicroMajor.findById(id);
  if (!microMajor) {
    throw new AppError("微专业不存在", 404);
  }

  if (microMajor.status !== MicroMajorStatus.APPROVED) {
    throw new AppError("仅已立项的微专业可以开新班", 400);
  }

  const nextCohortCount = microMajor.quota.nextCohortEnrolled || 0;
  const totalCapacity =
    microMajor.quota.maxClasses * microMajor.quota.capacityPerClass;

  let actualEnrolled = 0;
  let remainingForNext = 0;

  if (nextCohortCount <= totalCapacity) {
    actualEnrolled = nextCohortCount;
    remainingForNext = 0;
  } else {
    actualEnrolled = totalCapacity;
    remainingForNext = nextCohortCount - totalCapacity;
  }

  const updated = await MicroMajor.findOneAndUpdate(
    {
      _id: id,
      status: MicroMajorStatus.APPROVED,
      "quota.nextCohortEnrolled": nextCohortCount,
    },
    {
      $set: {
        "quota.currentEnrolled": actualEnrolled,
        "quota.nextCohortEnrolled": remainingForNext,
      },
      $inc: {
        "quota.waitlistCount": remainingForNext,
      },
    },
    { new: true, runValidators: true },
  );

  if (!updated) {
    throw new AppError("开班失败，数据已变更，请稍后重试", 409);
  }

  return updated;
};
