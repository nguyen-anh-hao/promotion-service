import Redis from 'ioredis';

export const REDIS = Symbol('REDIS');

export const redisProvider = {
  provide: REDIS,
  useFactory: (): Redis | null => {
    const addr = process.env.REDIS_ADDR;
    if (!addr) {
      return null;
    }
    return new Redis(addr, { maxRetriesPerRequest: 1 });
  },
};
