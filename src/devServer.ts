import * as dotenv from "dotenv";
dotenv.config();

import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import app from "./app";
import { logger } from "./middleware/logger";
import { College } from "./models/College";
import { MicroMajor } from "./models/MicroMajor";
import { MicroMajorStatus, ReviewLevel } from "./types";

const PORT = process.env.PORT || 3000;

const collegesData = [
  { code: "CS", name: "计算机科学与技术学院" },
  { code: "ECON", name: "经济学院" },
  { code: "LAW", name: "法学院" },
  { code: "MED", name: "医学院" },
  { code: "ART", name: "艺术与设计学院" },
];

const microMajorsData = [
  {
    code: "MICRO-AI-FIN",
    name: "人工智能与金融科技",
    departmentId: "CS",
    departmentName: "计算机科学与技术学院",
    fieldFocus:
      "聚焦人工智能技术在金融领域的创新应用，培养兼具技术能力与金融素养的复合型人才",
    interdisciplinaryTags: ["计算机科学", "金融学", "统计学"],
    employmentOpportunities: [
      "金融科技公司算法工程师",
      "银行智能风控部门",
      "证券量化交易分析师",
      "保险科技产品经理",
    ],
    courses: [
      {
        name: "机器学习基础",
        code: "AI001",
        credits: 3,
        hours: 48,
        instructor: "张教授",
        semester: "2025-秋季",
      },
      {
        name: "金融工程导论",
        code: "FIN001",
        credits: 3,
        hours: 48,
        instructor: "李教授",
        semester: "2025-秋季",
      },
      {
        name: "深度学习与神经网络",
        code: "AI002",
        credits: 4,
        hours: 64,
        instructor: "王教授",
        semester: "2026-春季",
      },
      {
        name: "量化投资策略",
        code: "FIN002",
        credits: 3,
        hours: 48,
        instructor: "赵教授",
        semester: "2026-春季",
      },
      {
        name: "区块链与数字货币",
        code: "AI003",
        credits: 2,
        hours: 32,
        instructor: "刘教授",
        semester: "2026-春季",
        isOptional: true,
      },
    ],
    totalCredits: 15,
    quota: {
      maxClasses: 2,
      capacityPerClass: 40,
      currentEnrolled: 75,
      waitlistCount: 5,
    },
    createdBy: "教务处-王老师",
    status: MicroMajorStatus.APPROVED,
    reviewRecords: [
      {
        level: ReviewLevel.DEPARTMENT,
        reviewer: "计算机学院-陈院长",
        comment: "方案设计合理，跨学科特色鲜明，同意提交校级复核",
        approved: true,
        reviewedAt: new Date("2025-03-15"),
      },
      {
        level: ReviewLevel.UNIVERSITY,
        reviewer: "教务处-周主任",
        comment: '符合国家"双千"计划要求，课程体系完整，同意立项',
        approved: true,
        reviewedAt: new Date("2025-04-01"),
      },
    ],
    revisionRecords: [
      {
        semester: "2025-秋季",
        changes: [
          {
            type: "add" as const,
            courseCode: "AI003",
            courseName: "区块链与数字货币",
            details: "响应行业需求，新增选修课",
          },
        ],
        operator: "计算机学院-教务办",
        operatedAt: new Date("2025-08-20"),
        remark: "根据2025级学生选课调研结果新增",
      },
    ],
    approvedAt: new Date("2025-04-01"),
  },
  {
    code: "MICRO-BIOINFO",
    name: "生物信息学与精准医疗",
    departmentId: "MED",
    departmentName: "医学院",
    fieldFocus: "运用计算生物学方法分析基因组数据，推动精准医疗的临床应用",
    interdisciplinaryTags: ["医学", "计算机科学", "生物学"],
    employmentOpportunities: [
      "三甲医院生物信息分析师",
      "基因检测公司研发工程师",
      "制药公司药物研发数据科学家",
      "科研院所研究员",
    ],
    courses: [
      {
        name: "分子生物学基础",
        code: "BIO001",
        credits: 3,
        hours: 48,
        instructor: "孙教授",
        semester: "2025-秋季",
      },
      {
        name: "生物信息学导论",
        code: "BIO002",
        credits: 3,
        hours: 48,
        instructor: "周教授",
        semester: "2025-秋季",
      },
      {
        name: "基因组学与数据分析",
        code: "BIO003",
        credits: 4,
        hours: 64,
        instructor: "吴教授",
        semester: "2026-春季",
      },
      {
        name: "机器学习在医学中的应用",
        code: "AI004",
        credits: 3,
        hours: 48,
        instructor: "郑教授",
        semester: "2026-春季",
      },
      {
        name: "精准医学临床实践",
        code: "MED001",
        credits: 3,
        hours: 48,
        instructor: "冯教授",
        semester: "2026-春季",
      },
    ],
    totalCredits: 16,
    quota: {
      maxClasses: 2,
      capacityPerClass: 30,
      currentEnrolled: 52,
      waitlistCount: 0,
    },
    createdBy: "医学院-蒋老师",
    status: MicroMajorStatus.APPROVED,
    reviewRecords: [
      {
        level: ReviewLevel.DEPARTMENT,
        reviewer: "医学院-韩院长",
        comment: "学科交叉优势明显，师资力量雄厚，同意上报",
        approved: true,
        reviewedAt: new Date("2025-03-20"),
      },
      {
        level: ReviewLevel.UNIVERSITY,
        reviewer: "教务处-周主任",
        comment: "响应健康中国战略，课程设置科学，同意立项",
        approved: true,
        reviewedAt: new Date("2025-04-10"),
      },
    ],
    revisionRecords: [],
    approvedAt: new Date("2025-04-10"),
  },
  {
    code: "MICRO-DIGI-LAW",
    name: "数字法学与网络治理",
    departmentId: "LAW",
    departmentName: "法学院",
    fieldFocus:
      "研究数字时代的法律问题，包括数据安全、人工智能伦理、网络空间治理等前沿领域",
    interdisciplinaryTags: ["法学", "计算机科学", "公共管理"],
    employmentOpportunities: [
      "互联网公司法务专员",
      "律师事务所科技法律师",
      "政府部门网络监管岗位",
      "数据合规咨询顾问",
    ],
    courses: [
      {
        name: "法理学前沿",
        code: "LAW001",
        credits: 2,
        hours: 32,
        instructor: "黄教授",
        semester: "2025-秋季",
      },
      {
        name: "网络法导论",
        code: "LAW002",
        credits: 3,
        hours: 48,
        instructor: "朱教授",
        semester: "2025-秋季",
      },
      {
        name: "数据安全与隐私保护",
        code: "LAW003",
        credits: 3,
        hours: 48,
        instructor: "秦教授",
        semester: "2026-春季",
      },
      {
        name: "人工智能伦理与法律",
        code: "LAW004",
        credits: 3,
        hours: 48,
        instructor: "尤教授",
        semester: "2026-春季",
      },
      {
        name: "数字证据与司法鉴定",
        code: "LAW005",
        credits: 3,
        hours: 48,
        instructor: "许教授",
        semester: "2026-春季",
      },
      {
        name: "网络治理实践案例",
        code: "LAW006",
        credits: 2,
        hours: 32,
        instructor: "何教授",
        semester: "2026-春季",
        isOptional: true,
      },
    ],
    totalCredits: 16,
    quota: {
      maxClasses: 2,
      capacityPerClass: 35,
      currentEnrolled: 68,
      waitlistCount: 3,
    },
    createdBy: "法学院-吕老师",
    status: MicroMajorStatus.APPROVED,
    reviewRecords: [
      {
        level: ReviewLevel.DEPARTMENT,
        reviewer: "法学院-施院长",
        comment: "紧扣时代需求，填补数字法治人才培养空白，同意上报",
        approved: true,
        reviewedAt: new Date("2025-03-25"),
      },
      {
        level: ReviewLevel.UNIVERSITY,
        reviewer: "教务处-周主任",
        comment: "响应国家数字经济战略，具有重要现实意义，同意立项",
        approved: true,
        reviewedAt: new Date("2025-04-15"),
      },
    ],
    revisionRecords: [
      {
        semester: "2025-秋季",
        changes: [
          {
            type: "update" as const,
            courseCode: "LAW004",
            courseName: "人工智能伦理与法律",
            details: "课时：32 → 48，学分：2 → 3",
          },
        ],
        operator: "法学院-教务办",
        operatedAt: new Date("2025-09-10"),
        remark: "根据教学委员会建议增加课时",
      },
    ],
    approvedAt: new Date("2025-04-15"),
  },
  {
    code: "MICRO-CULTURE-TECH",
    name: "数字文化创意与技术",
    departmentId: "ART",
    departmentName: "艺术与设计学院",
    fieldFocus:
      "融合艺术设计与数字技术，培养能够运用VR/AR、AI等技术进行文化创意产品开发的复合型人才",
    interdisciplinaryTags: ["艺术设计", "计算机科学", "传播学"],
    employmentOpportunities: [
      "互联网公司UI/UX设计师",
      "游戏公司美术总监",
      "文化传媒公司数字内容创作",
      "博物馆数字化展示设计师",
    ],
    courses: [
      {
        name: "数字艺术基础",
        code: "ART001",
        credits: 3,
        hours: 48,
        instructor: "孔教授",
        semester: "2025-秋季",
      },
      {
        name: "交互设计原理",
        code: "ART002",
        credits: 3,
        hours: 48,
        instructor: "曹教授",
        semester: "2025-秋季",
      },
      {
        name: "VR/AR技术与应用",
        code: "ART003",
        credits: 4,
        hours: 64,
        instructor: "严教授",
        semester: "2026-春季",
      },
      {
        name: "AI辅助设计",
        code: "ART004",
        credits: 3,
        hours: 48,
        instructor: "华教授",
        semester: "2026-春季",
      },
      {
        name: "数字IP运营与管理",
        code: "ART005",
        credits: 2,
        hours: 32,
        instructor: "金教授",
        semester: "2026-春季",
        isOptional: true,
      },
    ],
    totalCredits: 15,
    quota: {
      maxClasses: 2,
      capacityPerClass: 30,
      currentEnrolled: 58,
      waitlistCount: 2,
    },
    createdBy: "艺术学院-魏老师",
    status: MicroMajorStatus.APPROVED,
    reviewRecords: [
      {
        level: ReviewLevel.DEPARTMENT,
        reviewer: "艺术学院-陶院长",
        comment: "技术与艺术融合，符合文化产业发展趋势，同意上报",
        approved: true,
        reviewedAt: new Date("2025-03-28"),
      },
      {
        level: ReviewLevel.UNIVERSITY,
        reviewer: "教务处-周主任",
        comment: "课程体系创新，实践导向明确，同意立项",
        approved: true,
        reviewedAt: new Date("2025-04-20"),
      },
    ],
    revisionRecords: [],
    approvedAt: new Date("2025-04-20"),
  },
  {
    code: "MICRO-ENERGY-SYS",
    name: "智慧能源系统管理",
    departmentId: "ECON",
    departmentName: "经济学院",
    fieldFocus:
      "综合运用能源经济学、系统工程和人工智能技术，培养智慧能源规划与管理人才",
    interdisciplinaryTags: ["经济学", "能源工程", "环境科学", "计算机科学"],
    employmentOpportunities: [
      "能源集团战略规划师",
      "电力公司智能电网运营",
      "新能源企业项目经理",
      "政府能源政策研究",
    ],
    courses: [
      {
        name: "能源经济学",
        code: "ECON001",
        credits: 3,
        hours: 48,
        instructor: "姜教授",
        semester: "2025-秋季",
      },
      {
        name: "智能电网基础",
        code: "ENG001",
        credits: 3,
        hours: 48,
        instructor: "戚教授",
        semester: "2025-秋季",
      },
      {
        name: "能源系统建模",
        code: "ECON002",
        credits: 4,
        hours: 64,
        instructor: "谢教授",
        semester: "2026-春季",
      },
      {
        name: "双碳政策与市场机制",
        code: "ECON003",
        credits: 3,
        hours: 48,
        instructor: "邹教授",
        semester: "2026-春季",
      },
      {
        name: "新能源技术经济分析",
        code: "ECON004",
        credits: 3,
        hours: 48,
        instructor: "喻教授",
        semester: "2026-春季",
      },
    ],
    totalCredits: 16,
    quota: {
      maxClasses: 2,
      capacityPerClass: 25,
      currentEnrolled: 50,
      waitlistCount: 0,
    },
    createdBy: "经济学院-柏老师",
    status: MicroMajorStatus.APPROVED,
    reviewRecords: [
      {
        level: ReviewLevel.DEPARTMENT,
        reviewer: "经济学院-水院长",
        comment: "响应双碳战略，跨学科特色突出，同意上报",
        approved: true,
        reviewedAt: new Date("2025-03-30"),
      },
      {
        level: ReviewLevel.UNIVERSITY,
        reviewer: "教务处-周主任",
        comment: "国家战略急需，课程设置完整，同意立项",
        approved: true,
        reviewedAt: new Date("2025-04-25"),
      },
    ],
    revisionRecords: [
      {
        semester: "2025-秋季",
        changes: [
          {
            type: "remove" as const,
            courseCode: "ECON005",
            courseName: "能源金融",
            details: "与核心课程内容重叠度较高，移除选修",
          },
        ],
        operator: "经济学院-教务办",
        operatedAt: new Date("2025-08-15"),
        remark: "优化课程体系，避免内容重复",
      },
    ],
    approvedAt: new Date("2025-04-25"),
  },
];

const seedDatabase = async () => {
  logger.info("开始导入示例数据...");

  await College.deleteMany({});
  await College.insertMany(collegesData);
  logger.info(`成功导入 ${collegesData.length} 个学院`);

  await MicroMajor.deleteMany({});
  await MicroMajor.insertMany(microMajorsData);
  logger.info(`成功导入 ${microMajorsData.length} 个微专业`);

  logger.info("示例数据导入完成！");
};

const startDevServer = async () => {
  let mongod: MongoMemoryServer | null = null;

  try {
    mongod = await MongoMemoryServer.create();
    const mongoURI = mongod.getUri();

    logger.info(`内存 MongoDB 已启动: ${mongoURI}`);

    await mongoose.connect(mongoURI);
    logger.info("MongoDB 连接成功");

    await seedDatabase();

    const server = app.listen(PORT, () => {
      logger.info(`\n微专业申报管理系统开发服务器已启动`);
      logger.info(`服务地址: http://localhost:${PORT}`);
      logger.info(`API文档: http://localhost:${PORT}/`);
      logger.info(`数据库: 内存 MongoDB (开发模式)`);
      logger.info(`\n已预置5个已立项的微专业示例数据:`);
      microMajorsData.forEach((mm, i) => {
        logger.info(
          `   ${i + 1}. ${mm.name} (${mm.code}) - ${mm.departmentName}`,
        );
      });
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`收到 ${signal} 信号，正在关闭服务器...`);
      server.close(async () => {
        logger.info("HTTP 服务器已关闭");
        await mongoose.connection.close();
        logger.info("MongoDB 连接已关闭");
        if (mongod) {
          await mongod.stop();
          logger.info("内存 MongoDB 已停止");
        }
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    logger.error("开发服务器启动失败:", error);
    if (mongod) {
      try {
        await mongod.stop();
      } catch (_e) {
        /* ignore */
      }
    }
    process.exit(1);
  }
};

startDevServer();
