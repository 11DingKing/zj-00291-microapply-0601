import * as dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { connectDB } from './config/database';
import { logger } from './middleware/logger';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    
    const server = app.listen(PORT, () => {
      logger.info(`🚀 微专业申报管理系统已启动`);
      logger.info(`📍 服务地址: http://localhost:${PORT}`);
      logger.info(`📊 API文档: http://localhost:${PORT}/`);
      logger.info(`💾 数据库: ${process.env.MONGODB_URI}`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`收到 ${signal} 信号，正在关闭服务器...`);
      server.close(() => {
        logger.info('HTTP 服务器已关闭');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('uncaughtException', (error) => {
      logger.error('未捕获的异常:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason) => {
      logger.error('未处理的 Promise 拒绝:', reason);
    });
  } catch (error) {
    logger.error('服务器启动失败:', error);
    process.exit(1);
  }
};

startServer();
