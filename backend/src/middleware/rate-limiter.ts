import type { Request, Response, NextFunction } from 'express';

interface bucket {
  tokens: number;
  lastRefill: number;
}

const CAPACITY: number = 100;
const REFILL_RATE: number = 2;

const tokenBucket = new Map<string, bucket>();

export const tokenRateLimiter = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const now: number = Date.now();

  const ip = req.ip ?? req.socket.remoteAddress;
  if (!ip)
    return res.status(500).json({
      message: 'Unable to identify client',
    });

  let userBucket = tokenBucket.get(ip);

  if (!userBucket) {
    userBucket = {
      tokens: CAPACITY,
      lastRefill: now,
    };
  }

  const elapsedTime = (now - userBucket.lastRefill) / 1000;
  const newTokens = REFILL_RATE * elapsedTime;

  userBucket.tokens = Math.min(CAPACITY, userBucket.tokens + newTokens);
  userBucket.lastRefill = now;

  if (userBucket.tokens < 1) {
    tokenBucket.set(ip, userBucket);

    return res.status(429).json({
      status: 'fail',
      message: 'Too many requests',
    });
  }

  userBucket.tokens--;
  tokenBucket.set(ip, userBucket);

  next();
};

// interface TimeAndCount {
//   Time: number;
//   Count: number;
// }

// const bucket = new Map<string, TimeAndCount>();

// export const fixedRateLimiter = (
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ) => {
//   const currTime: number = Date.now();

//   const ip: string = req.ip || req.socket.remoteAddress || 'unknown';

//   if (ip === 'unknown') {
//     return res.status(500).json({
//       message: 'Unable to identify client',
//     });
//   }

//   const userBucket = bucket.get(ip);

//   if (!userBucket) {
//     bucket.set(ip, { Time: currTime, Count: 99 });
//     next();
//     return;
//   }

//   const start = userBucket.Time;
//   const cnt = userBucket.Count;

//   const timeElapsed = currTime - start;

//   if (timeElapsed > 1 * 60 * 60 * 1000) {
//     bucket.set(ip, { Time: currTime, Count: 99 });
//     next();
//     return;
//   }

//   if (userBucket.Count <= 0) {
//     return res.status(429).json({
//       status: 'fail',
//       message: 'Too many requests',
//     });
//   }

//   bucket.set(ip, { Time: start, Count: cnt - 1 });
//   next();
// };
