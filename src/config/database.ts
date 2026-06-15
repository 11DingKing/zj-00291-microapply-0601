import mongoose from 'mongoose';
import { logger } from '../middleware/logger';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/microapply';
    
    await mongoose.connect(mongoURI);
    
    logger.info('MongoDB 连接成功');
    
    mongoose.connection.on('error', (error) => {
      logger.error('MongoDB 连接错误:', error);
    });
    
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB 连接断开');
    });
  } catch (error) {
    logger.error('MongoDB 连接失败:', error);
    process.exit(1);
  }
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.connection.close();
  logger.info('MongoDB 已断开连接');
};
