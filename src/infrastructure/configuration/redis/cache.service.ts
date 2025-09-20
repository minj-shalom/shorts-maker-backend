import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import { RedisService } from '@liaoliaots/nestjs-redis';

@Injectable()
export class CacheService {
  private readonly redisClient: Redis;
  constructor(private readonly redisService: RedisService) {
    this.redisClient = this.redisService.getOrThrow();
  }

  async get(key: string): Promise<string | null> {
    return this.redisClient.get(key);
  }

  async set(key: string, value: any, expire?: number): Promise<'OK'> {
    return this.redisClient.set(key, value, 'EX', expire ?? 10);
  }

  async setNoTTL(key: string, value: string): Promise<'OK'> {
    return this.redisClient.set(key, value);
  }

  async del(key: string): Promise<number> {
    return this.redisClient.del(key);
  }

  async lpush(key: string, value: any) {
    if (Array.isArray(value)) {
      return this.redisClient.lpush(key, ...JSON.stringify(value));
    } else {
      return this.redisClient.lpush(key, JSON.stringify(value));
    }
  }

  async rpush(key: string, value: any) {
    if (Array.isArray(value)) {
      return this.redisClient.rpush(key, ...JSON.stringify(value));
    } else {
      return this.redisClient.rpush(key, JSON.stringify(value));
    }
  }

  async lpop(key: string) {
    return this.redisClient.lpop(key);
  }

  async lrange(key: string, startLocation: number, lastLocation: number) {
    return this.redisClient.lrange(key, startLocation, lastLocation);
  }

  async lpos(key: string, getLocation: number) {
    return this.redisClient.lpos(key, getLocation);
  }

  async setIpLock(ip: string, ttl: number): Promise<'OK'> {
    const key = `send_to_ip_lock:${ip}`;
    return this.redisClient.set(key, 'Lock', 'EX', ttl);
  }

  async setIpSendCount(ip: string, ttl: number): Promise<'OK'> {
    const key = `send_to_ip_count:${ip}`;
    return this.redisClient.set(key, '1', 'EX', ttl);
  }

  async incrementIpSendCount(ip: string): Promise<number> {
    const key = `send_to_ip_count:${ip}`;
    return this.redisClient.incr(key);
  }

  async getIpSendCount(ip: string): Promise<number | null> {
    const key = `send_to_ip_count:${ip}`;
    const count = await this.redisClient.get(key);
    return count ? parseInt(count) : null;
  }

  async isSendIpLockExpired(ip: string): Promise<boolean> {
    const key = `send_to_ip_lock:${ip}`;
    const ttl = await this.redisClient.ttl(key);

    return ttl < 0;
  }

  async delIpSendCount(ip: string): Promise<number> {
    const key = `send_to_ip_count:${ip}`;
    return this.redisClient.del(key);
  }

  async delIpLock(ip: string): Promise<number> {
    const key = `send_to_ip_lock:${ip}`;
    return this.redisClient.del(key);
  }
}
