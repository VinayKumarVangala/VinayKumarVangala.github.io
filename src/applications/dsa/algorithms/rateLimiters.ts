/**
 * Rate limiters for the "Rate limiter sandbox" demo. Illustrative implementations
 * written for this site; they are not Gatekeeper's code.
 */
import { seededRandom } from '@/lib/random';

export type Limiter = (timeMs: number) => boolean;

/** Token bucket: bursts up to `capacity`, then a steady `refillPerSecond`. */
export const createTokenBucket = ({ capacity, refillPerSecond }: { capacity: number; refillPerSecond: number }): Limiter => {
  let tokens = capacity;
  let last = 0;
  return (timeMs) => {
    tokens = Math.min(capacity, tokens + ((timeMs - last) / 1000) * refillPerSecond);
    last = timeMs;
    if (tokens >= 1) {
      tokens -= 1;
      return true;
    }
    return false;
  };
};

/** Sliding window log: at most `limit` accepted requests in any `windowMs` span. */
export const createSlidingWindow = ({ limit, windowMs }: { limit: number; windowMs: number }): Limiter => {
  const accepted: number[] = [];
  return (timeMs) => {
    while (accepted.length && accepted[0] <= timeMs - windowMs) accepted.shift();
    if (accepted.length < limit) {
      accepted.push(timeMs);
      return true;
    }
    return false;
  };
};

/**
 * Request arrival times over `durationMs`. `intensity` 0 is steady normal traffic (about 4 per second);
 * 1 is an attack of about 60 per second arriving in bursts.
 */
export const generateRequests = (intensity: number, durationMs: number, seed: number) => {
  const random = seededRandom(seed);
  const baseRate = 4 + intensity * 56;
  const times: number[] = [];
  let t = 0;
  while (t < durationMs) {
    const burst = intensity > 0.3 && random() < intensity * 0.15;
    const gap = burst ? 2 : -Math.log(1 - random()) * (1000 / baseRate);
    t += gap;
    if (t < durationMs) times.push(Math.round(t));
  }
  return times;
};

export interface SimulationResult {
  allowed: number[];
  dropped: number[];
}

export const simulate = (requests: number[], limiter: Limiter): SimulationResult => {
  const allowed: number[] = [];
  const dropped: number[] = [];
  for (const t of requests) (limiter(t) ? allowed : dropped).push(t);
  return { allowed, dropped };
};
