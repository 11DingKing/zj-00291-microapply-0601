import express from "express";
import cors from "cors";
import helmet from "helmet";
import { json, urlencoded } from "express";

import { requestLogger } from "./middleware/logger";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler";

import microMajorRoutes from "./routes/microMajorRoutes";
import statisticsRoutes from "./routes/statisticsRoutes";
import collegeRoutes from "./routes/collegeRoutes";
import externalExpertRoutes from "./routes/externalExpertRoutes";
import expertReviewRoutes from "./routes/expertReviewRoutes";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(json({ limit: "10mb" }));
app.use(urlencoded({ extended: true, limit: "10mb" }));

app.use(requestLogger);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "微专业申报管理系统运行正常",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

app.use("/api/micromajors", microMajorRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/experts", externalExpertRoutes);
app.use("/api/expert-reviews", expertReviewRoutes);

app.get("/", (_req, res) => {
  res.json({
    name: "微专业开设申报管理系统",
    version: "1.0.0",
    description: '教育部"双千"计划微专业申报与管理后端服务',
    endpoints: {
      health: "GET /api/health",
      microMajors: {
        list: "GET /api/micromajors",
        create: "POST /api/micromajors",
        get: "GET /api/micromajors/:id",
        update: "PUT /api/micromajors/:id",
        submitReview: "POST /api/micromajors/:id/submit-review",
        departmentReview: "POST /api/micromajors/:id/department-review",
        universityReview: "POST /api/micromajors/:id/university-review",
        suspend: "POST /api/micromajors/:id/suspend",
        enroll: "POST /api/micromajors/:id/enroll",
        addCourse: "POST /api/micromajors/:id/courses",
        updateCourse: "PUT /api/micromajors/:id/courses/:courseCode",
        removeCourse: "DELETE /api/micromajors/:id/courses/:courseCode",
        revisions: "GET /api/micromajors/:id/revisions",
      },
      statistics: {
        overview: "GET /api/statistics/overview",
        byCollege: "GET /api/statistics/by-college",
        catalog: "GET /api/statistics/catalog",
        dashboard: "GET /api/statistics/dashboard",
      },
      colleges: {
        list: "GET /api/colleges",
        create: "POST /api/colleges",
      },
      externalExperts: {
        list: "GET /api/experts",
        create: "POST /api/experts",
        get: "GET /api/experts/:id",
        update: "PUT /api/experts/:id",
        delete: "DELETE /api/experts/:id",
      },
      expertReviews: {
        list: "GET /api/expert-reviews",
        create: "POST /api/expert-reviews/micromajor/:microMajorId",
        getByMicroMajor: "GET /api/expert-reviews/micromajor/:microMajorId",
        get: "GET /api/expert-reviews/:id",
        update: "PUT /api/expert-reviews/:id",
        delete: "DELETE /api/expert-reviews/:id",
        addExperts: "POST /api/expert-reviews/:id/experts",
        removeExpert: "DELETE /api/expert-reviews/:id/experts/:expertId",
        updateExpertWeight:
          "PUT /api/expert-reviews/:id/experts/:expertId/weight",
        startSession: "POST /api/expert-reviews/:id/start",
        submitScore: "POST /api/expert-reviews/:id/experts/:expertId/score",
        completeSession: "POST /api/expert-reviews/:id/complete",
      },
    },
  });
});

app.use(notFoundHandler);

app.use(errorHandler);

export default app;
