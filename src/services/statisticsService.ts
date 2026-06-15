import { MicroMajor } from "../models/MicroMajor";
import { College } from "../models/College";
import { MicroMajorStatus, ICollegeStats } from "../types";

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

      return {
        collegeCode: college.code,
        collegeName: college.name,
        activeCount,
        interdisciplinaryCount,
        interdisciplinaryRatio,
        totalSubmitted,
        approvedCount,
        approvalRate,
      };
    }),
  );

  return stats;
};

export const getOverallStatistics = async () => {
  const allMicroMajors = await MicroMajor.find();

  const statusCounts = {
    [MicroMajorStatus.DRAFT]: 0,
    [MicroMajorStatus.PENDING_DEPARTMENT_REVIEW]: 0,
    [MicroMajorStatus.PENDING_UNIVERSITY_REVIEW]: 0,
    [MicroMajorStatus.APPROVED]: 0,
    [MicroMajorStatus.SUSPENDED]: 0,
  };

  let totalCourses = 0;
  let totalEnrolled = 0;
  let totalWaitlist = 0;
  let interdisciplinaryCount = 0;

  allMicroMajors.forEach((mm) => {
    statusCounts[mm.status]++;

    if (mm.status === MicroMajorStatus.APPROVED) {
      totalCourses += mm.courses.length;
      totalEnrolled += mm.quota.currentEnrolled;
      totalWaitlist += mm.quota.waitlistCount;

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

  return {
    collegeCount,
    statusCounts,
    totalMicroMajors: allMicroMajors.length,
    activeCount,
    totalCourses,
    totalEnrolled,
    totalWaitlist,
    interdisciplinaryCount,
    overallInterdisciplinaryRatio,
    totalSubmitted,
    approvalRate,
  };
};

export const getMicroMajorCatalog = async () => {
  const majors = await MicroMajor.find({
    status: MicroMajorStatus.APPROVED,
  }).select(
    "code name departmentName fieldFocus interdisciplinaryTags employmentOpportunities courses totalCredits quota",
  );

  return majors.map((mm) => {
    const obj = mm.toObject();
    const calculatedCredits = mm.courses.reduce((sum, c) => sum + c.credits, 0);
    if (obj.totalCredits !== calculatedCredits) {
      obj.totalCredits = calculatedCredits;
    }
    return obj;
  });
};
