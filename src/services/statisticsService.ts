import { MicroMajor } from "../models/MicroMajor";
import { College } from "../models/College";
import { ExpertReviewSession } from "../models/ExpertReviewSession";
import { MicroMajorStatus, ICollegeStats, ExpertReviewStatus } from "../types";

export const getCollegeStatistics = async (): Promise<ICollegeStats[]> => {
  const colleges = await College.find();

  const stats = await Promise.all(
    colleges.map(async (college) => {
      const allMicroMajors = await MicroMajor.find({
        departmentId: college.code,
      });

      const activeCount = allMicroMajors.filter(
        (mm) => mm.status === MicroMajorStatus.APPROVED,
      ).length;

      const interdisciplinaryCount = allMicroMajors.filter(
        (mm) =>
          mm.status === MicroMajorStatus.APPROVED &&
          mm.interdisciplinaryTags &&
          mm.interdisciplinaryTags.length >= 2,
      ).length;

      const interdisciplinaryRatio =
        activeCount > 0
          ? Math.round((interdisciplinaryCount / activeCount) * 100) / 100
          : 0;

      const totalSubmitted = allMicroMajors.filter(
        (mm) => mm.reviewRecords && mm.reviewRecords.length > 0,
      ).length;

      const approvedCount = allMicroMajors.filter(
        (mm) => mm.status === MicroMajorStatus.APPROVED,
      ).length;

      const approvalRate =
        totalSubmitted > 0
          ? Math.round((approvedCount / totalSubmitted) * 100) / 100
          : 0;

      const mmIds = allMicroMajors.map((mm) => mm._id);
      const completedSessions = await ExpertReviewSession.find({
        microMajorId: { $in: mmIds },
        status: ExpertReviewStatus.COMPLETED,
      });

      const totalExpertReviewed = completedSessions.length;
      const expertPassedCount = completedSessions.filter(
        (s) => s.passed === true,
      ).length;

      const expertReviewPassRate =
        totalExpertReviewed > 0
          ? Math.round((expertPassedCount / totalExpertReviewed) * 100) / 100
          : 0;

      const scoredSessions = completedSessions.filter(
        (s) =>
          s.totalWeightedScore !== undefined && s.totalWeightedScore !== null,
      );
      const totalScore = scoredSessions.reduce(
        (sum, s) => sum + (s.totalWeightedScore || 0),
        0,
      );
      const avgExpertReviewScore =
        scoredSessions.length > 0
          ? Math.round((totalScore / scoredSessions.length) * 100) / 100
          : 0;

      return {
        collegeCode: college.code,
        collegeName: college.name,
        activeCount,
        interdisciplinaryCount,
        interdisciplinaryRatio,
        totalSubmitted,
        approvedCount,
        approvalRate,
        totalExpertReviewed,
        expertPassedCount,
        expertReviewPassRate,
        avgExpertReviewScore,
      };
    }),
  );

  return stats;
};

export const getOverallStatistics = async () => {
  const allMicroMajors = await MicroMajor.find();

  const statusCounts = {
    [MicroMajorStatus.DRAFT]: 0,
    [MicroMajorStatus.PENDING_EXPERT_REVIEW]: 0,
    [MicroMajorStatus.PENDING_DEPARTMENT_REVIEW]: 0,
    [MicroMajorStatus.PENDING_UNIVERSITY_REVIEW]: 0,
    [MicroMajorStatus.APPROVED]: 0,
    [MicroMajorStatus.SUSPENDED]: 0,
  };

  let totalCourses = 0;
  let totalEnrolled = 0;
  let totalWaitlist = 0;
  let totalNextCohort = 0;
  let interdisciplinaryCount = 0;

  allMicroMajors.forEach((mm) => {
    statusCounts[mm.status]++;

    if (mm.status === MicroMajorStatus.APPROVED) {
      totalCourses += mm.courses.length;
      totalEnrolled += mm.quota.currentEnrolled;
      totalWaitlist += mm.quota.waitlistCount;
      totalNextCohort += mm.quota.nextCohortEnrolled || 0;

      if (mm.interdisciplinaryTags && mm.interdisciplinaryTags.length >= 2) {
        interdisciplinaryCount++;
      }
    }
  });

  const collegeCount = await College.countDocuments();
  const activeCount = statusCounts[MicroMajorStatus.APPROVED];
  const totalSubmitted = allMicroMajors.filter(
    (mm) => mm.reviewRecords && mm.reviewRecords.length > 0,
  ).length;
  const approvalRate =
    totalSubmitted > 0
      ? Math.round((activeCount / totalSubmitted) * 100) / 100
      : 0;
  const overallInterdisciplinaryRatio =
    activeCount > 0
      ? Math.round((interdisciplinaryCount / activeCount) * 100) / 100
      : 0;

  const allCompletedSessions = await ExpertReviewSession.find({
    status: ExpertReviewStatus.COMPLETED,
  });
  const totalExpertReviewed = allCompletedSessions.length;
  const expertPassedCount = allCompletedSessions.filter(
    (s) => s.passed === true,
  ).length;
  const expertReviewPassRate =
    totalExpertReviewed > 0
      ? Math.round((expertPassedCount / totalExpertReviewed) * 100) / 100
      : 0;
  const scoredSessions = allCompletedSessions.filter(
    (s) => s.totalWeightedScore !== undefined && s.totalWeightedScore !== null,
  );
  const totalScore = scoredSessions.reduce(
    (sum, s) => sum + (s.totalWeightedScore || 0),
    0,
  );
  const avgExpertReviewScore =
    scoredSessions.length > 0
      ? Math.round((totalScore / scoredSessions.length) * 100) / 100
      : 0;

  const inProgressSessionCount = await ExpertReviewSession.countDocuments({
    status: ExpertReviewStatus.IN_PROGRESS,
  });
  const draftSessionCount = await ExpertReviewSession.countDocuments({
    status: ExpertReviewStatus.DRAFT,
  });
  const externalExpertCount = await College.countDocuments({}).then(
    async () => {
      const { ExternalExpert } = await import("../models/ExternalExpert");
      return ExternalExpert.countDocuments();
    },
  );

  return {
    collegeCount,
    statusCounts,
    totalMicroMajors: allMicroMajors.length,
    activeCount,
    totalCourses,
    totalEnrolled,
    totalWaitlist,
    totalNextCohort,
    interdisciplinaryCount,
    overallInterdisciplinaryRatio,
    totalSubmitted,
    approvalRate,
    expertReview: {
      totalExpertReviewed,
      expertPassedCount,
      expertReviewPassRate,
      avgExpertReviewScore,
      inProgressSessionCount,
      draftSessionCount,
      externalExpertCount,
    },
  };
};

export const getMicroMajorCatalog = async () => {
  const majors = await MicroMajor.find({
    status: MicroMajorStatus.APPROVED,
  }).select(
    "code name departmentName fieldFocus interdisciplinaryTags employmentOpportunities courses totalCredits quota expertReviewSummary",
  );

  return majors.map((mm) => {
    const obj = mm.toObject();
    const calculatedCredits = mm.courses.reduce((sum, c) => sum + c.credits, 0);
    if (obj.totalCredits !== calculatedCredits) {
      obj.totalCredits = calculatedCredits;
    }

    const totalCapacity = mm.quota.maxClasses * mm.quota.capacityPerClass;
    const remainingCapacity = totalCapacity - mm.quota.currentEnrolled;
    (obj as any).quotaInfo = {
      totalCapacity,
      currentEnrolled: mm.quota.currentEnrolled,
      remainingCapacity,
      isFull: remainingCapacity <= 0,
      nextCohortEnrolled: mm.quota.nextCohortEnrolled || 0,
    };

    return obj;
  });
};
