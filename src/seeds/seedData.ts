import * as dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { College } from "../models/College";
import { MicroMajor } from "../models/MicroMajor";
import { ExternalExpert } from "../models/ExternalExpert";
import { ExpertReviewSession } from "../models/ExpertReviewSession";
import {
  MicroMajorStatus,
  ReviewLevel,
  ExpertReviewStatus,
  ScoringCriterionKey,
} from "../types";
import { logger } from "../middleware/logger";

const collegesData = [
  { code: "CS", name: "计算机科学与技术学院" },
  { code: "ECON", name: "经济学院" },
  { code: "LAW", name: "法学院" },
  { code: "MED", name: "医学院" },
  { code: "ART", name: "艺术与设计学院" },
];

const expertsData = [
  {
    name: "李明远",
    title: "教授/博导",
    organization: "清华大学计算机系",
    field: "人工智能、机器学习",
    email: "limy@tsinghua.edu.cn",
    phone: "010-6277xxxx",
  },
  {
    name: "王海峰",
    title: "研究员",
    organization: "中科院计算所",
    field: "自然语言处理、深度学习",
    email: "wanghf@ict.ac.cn",
    phone: "010-6266xxxx",
  },
  {
    name: "陈志强",
    title: "首席经济学家",
    organization: "中国人民银行金融研究所",
    field: "金融科技、货币政策",
    email: "chenzq@pbc.gov.cn",
  },
  {
    name: "张晓峰",
    title: "教授/主任医师",
    organization: "北京协和医学院",
    field: "基因组学、精准医疗",
    email: "zhangxf@pumc.edu.cn",
  },
  {
    name: "刘建国",
    title: "教授/博导",
    organization: "复旦大学生命科学院",
    field: "生物信息学、分子生物学",
    email: "liujg@fudan.edu.cn",
  },
  {
    name: "周浩然",
    title: "高级合伙人",
    organization: "金杜律师事务所",
    field: "网络法、数据合规",
    email: "zhouhr@cn.kwm.com",
  },
  {
    name: "吴思琪",
    title: "教授/博导",
    organization: "北京大学法学院",
    field: "数字法学、人工智能伦理",
    email: "wusq@pku.edu.cn",
  },
  {
    name: "孙艺菲",
    title: "创意总监",
    organization: "腾讯CDC用户研究中心",
    field: "交互设计、数字内容",
    email: "sunyf@tencent.com",
  },
  {
    name: "郑文博",
    title: "教授/博导",
    organization: "中央美术学院",
    field: "数字艺术、新媒体",
    email: "zhengwb@cafa.edu.cn",
  },
  {
    name: "钱志远",
    title: "首席战略官",
    organization: "国家电网能源研究院",
    field: "能源经济、双碳政策",
    email: "qianzy@sgeri.sgcc.com.cn",
  },
  {
    name: "黄伟民",
    title: "教授/博导",
    organization: "中国人民大学经济学院",
    field: "能源经济学、环境经济",
    email: "huangwm@ruc.edu.cn",
  },
  {
    name: "赵凯伦",
    title: "技术副总裁",
    organization: "蚂蚁集团AI实验室",
    field: "金融AI、区块链",
    email: "zhaokl@antgroup.com",
  },
];

const defaultCriteria = [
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
            type: "add",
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
    expertPanelIndexes: [0, 2, 11],
    expertScores: [
      {
        expertIdx: 0,
        scores: [92, 88, 85],
        comment: "技术与金融融合思路清晰，建议增加实战案例比重",
        weight: 1,
      },
      {
        expertIdx: 2,
        scores: [90, 85, 95],
        comment: "就业方向精准，契合金融数字化转型大趋势",
        weight: 1,
      },
      {
        expertIdx: 11,
        scores: [88, 90, 88],
        comment: "课程体系完整，建议强化金融合规相关内容",
        weight: 1,
      },
    ],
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
    expertPanelIndexes: [3, 4, 1],
    expertScores: [
      {
        expertIdx: 3,
        scores: [95, 92, 90],
        comment: "选题极具临床价值，师资配置合理",
        weight: 1,
      },
      {
        expertIdx: 4,
        scores: [93, 90, 88],
        comment: "课程设计兼顾理论与实践，交叉特色突出",
        weight: 1,
      },
      {
        expertIdx: 1,
        scores: [90, 92, 85],
        comment: "算法与生物学结合良好，建议增加开源工具实训",
        weight: 1,
      },
    ],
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
            type: "update",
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
    expertPanelIndexes: [5, 6, 2],
    expertScores: [
      {
        expertIdx: 5,
        scores: [93, 95, 90],
        comment: "实务与法理并重，师资兼具业界经验",
        weight: 1,
      },
      {
        expertIdx: 6,
        scores: [92, 93, 88],
        comment: "课程体系系统，覆盖数字法核心议题",
        weight: 1,
      },
      {
        expertIdx: 2,
        scores: [88, 86, 92],
        comment: "契合金融数据合规需求，就业市场广阔",
        weight: 1,
      },
    ],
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
    expertPanelIndexes: [7, 8, 0],
    expertScores: [
      {
        expertIdx: 7,
        scores: [90, 92, 95],
        comment: "贴合数字创意产业需求，业界资源丰富",
        weight: 1,
      },
      {
        expertIdx: 8,
        scores: [95, 93, 90],
        comment: "艺术表达与技术实现结合良好，作品集导向明确",
        weight: 1,
      },
      {
        expertIdx: 0,
        scores: [88, 90, 92],
        comment: "AI技术赋能创意，方向前沿",
        weight: 1,
      },
    ],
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
            type: "remove",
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
    expertPanelIndexes: [9, 10, 2],
    expertScores: [
      {
        expertIdx: 9,
        scores: [95, 93, 96],
        comment: "直击能源行业痛点，战略价值突出",
        weight: 1,
      },
      {
        expertIdx: 10,
        scores: [93, 92, 90],
        comment: "理论体系扎实，政策与市场双重导向",
        weight: 1,
      },
      {
        expertIdx: 2,
        scores: [90, 88, 92],
        comment: "绿色金融契合点清晰，就业前景广阔",
        weight: 1,
      },
    ],
  },
];

const buildExpertScores = (
  panel: any[],
  scoreDefs: {
    expertIdx: number;
    scores: number[];
    comment: string;
    weight: number;
  }[],
  criteria: any[],
) => {
  return scoreDefs.map((sd) => {
    const exp = panel[sd.expertIdx];
    const scoreItems = criteria.map((c, i) => ({
      criterionKey: c.key,
      score: sd.scores[i],
      maxScore: c.maxScore,
    }));
    const rawWeighted =
      scoreItems.reduce((sum: number, item: any) => {
        const criterion = criteria.find(
          (cc: any) => cc.key === item.criterionKey,
        );
        const normalized = item.maxScore > 0 ? item.score / item.maxScore : 0;
        return sum + normalized * criterion.weight;
      }, 0) * sd.weight;
    return {
      expertId: exp._id,
      expertName: exp.name,
      expertTitle: exp.title,
      expertOrganization: exp.organization,
      weight: sd.weight,
      scoreItems,
      comment: sd.comment,
      weightedScore: rawWeighted,
      scoredAt: new Date("2025-03-10"),
    };
  });
};

const calculateTotalWeighted = (scores: any[]) => {
  const totalWeight = scores.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight <= 0) return 0;
  const rawSum = scores.reduce((sum, s) => sum + s.weightedScore, 0);
  return Math.round((rawSum / totalWeight) * 10000) / 100;
};

const seedDatabase = async () => {
  try {
    const mongoURI =
      process.env.MONGODB_URI || "mongodb://localhost:27017/microapply";
    await mongoose.connect(mongoURI);
    logger.info("MongoDB 连接成功，开始导入示例数据...");

    await College.deleteMany({});
    logger.info("已清空学院数据");

    const insertedColleges = await College.insertMany(collegesData);
    logger.info(`成功导入 ${insertedColleges.length} 个学院`);

    await ExternalExpert.deleteMany({});
    logger.info("已清空校外专家数据");

    const insertedExperts = await ExternalExpert.insertMany(expertsData);
    logger.info(`成功导入 ${insertedExperts.length} 位校外专家`);

    await MicroMajor.deleteMany({});
    logger.info("已清空微专业数据");

    await ExpertReviewSession.deleteMany({});
    logger.info("已清空论证场次数据");

    for (const mmData of microMajorsData as any[]) {
      const {
        expertPanelIndexes,
        expertScores: scoreDefs,
        ...mmFields
      } = mmData;

      const mm = new MicroMajor({
        ...mmFields,
        status: MicroMajorStatus.PENDING_EXPERT_REVIEW,
      });
      const insertedMM = await mm.save();

      const panel = expertPanelIndexes.map((i: number) => insertedExperts[i]);
      const sessionName = `${insertedMM.code} 校外专家论证会`;

      const session = new ExpertReviewSession({
        microMajorId: insertedMM._id,
        microMajorCode: insertedMM.code,
        microMajorName: insertedMM.name,
        sessionName,
        sessionDate: new Date("2025-03-10"),
        location: "行政楼302会议室",
        status: ExpertReviewStatus.DRAFT,
        passThreshold: 70,
        criteria: defaultCriteria,
        experts: panel.map((e: any) => ({
          expertId: e._id,
          expertName: e.name,
          expertTitle: e.title,
          expertOrganization: e.organization,
          weight: 1,
        })),
        scores: [],
        createdBy: "教务处-论证秘书",
      });
      let savedSession = await session.save();
      await ExpertReviewSession.findByIdAndUpdate(savedSession._id, {
        status: ExpertReviewStatus.IN_PROGRESS,
      });

      const scores = buildExpertScores(panel, scoreDefs, defaultCriteria);
      savedSession = (await ExpertReviewSession.findByIdAndUpdate(
        savedSession._id,
        { scores },
        { new: true },
      )) as any;

      const totalWeighted = calculateTotalWeighted(scores);
      const passed = totalWeighted >= 70;
      const completedAt = new Date("2025-03-10T16:00:00");

      await ExpertReviewSession.findByIdAndUpdate(savedSession._id, {
        status: ExpertReviewStatus.COMPLETED,
        totalWeightedScore: totalWeighted,
        passed,
        completedAt,
      });

      const summary = {
        sessionId: savedSession._id,
        sessionName,
        totalWeightedScore: totalWeighted,
        passThreshold: 70,
        passed,
        status: ExpertReviewStatus.COMPLETED,
        completedAt,
        expertCount: panel.length,
        scoredCount: scores.length,
      };

      await MicroMajor.findByIdAndUpdate(insertedMM._id, {
        status:
          insertedMM.status === MicroMajorStatus.APPROVED
            ? MicroMajorStatus.APPROVED
            : passed
              ? MicroMajorStatus.PENDING_DEPARTMENT_REVIEW
              : MicroMajorStatus.DRAFT,
        expertReviewSummary: summary,
      });

      const existingReviewRecords = mmFields.reviewRecords || [];
      await MicroMajor.findByIdAndUpdate(insertedMM._id, {
        status: MicroMajorStatus.APPROVED,
        reviewRecords: existingReviewRecords,
      });
    }

    const mmCount = await MicroMajor.countDocuments();
    logger.info(`成功导入 ${mmCount} 个微专业`);

    const sessionCount = await ExpertReviewSession.countDocuments();
    logger.info(`成功创建 ${sessionCount} 个论证场次`);

    const counts = await MicroMajor.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    logger.info("各状态微专业数量统计:");
    counts.forEach((item: { _id: string; count: number }) => {
      logger.info(`  ${item._id}: ${item.count} 个`);
    });

    const sessionStats = await ExpertReviewSession.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    logger.info("论证场次状态统计:");
    sessionStats.forEach((item: { _id: string; count: number }) => {
      logger.info(`  ${item._id}: ${item.count} 个`);
    });

    logger.info("示例数据导入完成！");
    await mongoose.connection.close();
    logger.info("数据库连接已关闭");

    process.exit(0);
  } catch (error) {
    logger.error("数据导入失败:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
