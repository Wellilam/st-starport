import { beforeEach, describe, expect, it } from 'vitest';
import {
  acquireIllustSlot,
  IllustHttpError,
  parseRetryHintMs,
  resetIllustGatesForTest,
  runWithIllustRateLimit,
} from './illustRateLimit';

describe('illustRateLimit (staggered concurrency + HTTP 429 self-healing)', () => {
  beforeEach(() => {
    resetIllustGatesForTest();
  });

  it('parses Retry-After header and Chinese/English gateway rate-limit body messages', () => {
    expect(parseRetryHintMs('2', '')).toBe(2300);
    expect(
      parseRetryHintMs(
        null,
        '{"detail":"GPT 生图请求过于频繁：同一账号或同一 IP 每 1 秒只能请求一次，请 1 秒后重试"}',
      ),
    ).toBe(1350);
    expect(parseRetryHintMs(null, 'Rate limited, please retry after 3 seconds')).toBe(3350);
    expect(parseRetryHintMs(null, 'invalid api key')).toBeNull();
  });

  it('staggers simultaneous multi-concurrency launches by minIntervalMs while still running in parallel', async () => {
    let clock = 1000;
    const launches: number[] = [];
    const sleeps: number[] = [];

    const now = () => clock;
    const sleep = async (ms: number) => {
      sleeps.push(ms);
      const target = clock + ms;
      await Promise.resolve();
      if (target > clock) clock = target;
    };

    // 3 concurrent tasks start at the exact same timestamp (clock = 1000) with concurrency = 3 and minInterval = 1500ms
    const [r1, r2, r3] = await Promise.all([
      acquireIllustSlot('openai::test', { concurrency: 3, minIntervalMs: 1500, now, sleep }).then((rel) => {
        launches.push(clock);
        return rel;
      }),
      acquireIllustSlot('openai::test', { concurrency: 3, minIntervalMs: 1500, now, sleep }).then((rel) => {
        launches.push(clock);
        return rel;
      }),
      acquireIllustSlot('openai::test', { concurrency: 3, minIntervalMs: 1500, now, sleep }).then((rel) => {
        launches.push(clock);
        return rel;
      }),
    ]);

    expect(launches[0]).toBe(1000);
    expect(sleeps).toEqual([1500, 3000]);
    r1();
    r2();
    r3();
  });

  it('automatically retries HTTP 429 and recovers without throwing, while immediately failing on 401', async () => {
    let attempts = 0;
    const retryNotices: number[] = [];

    const okResult = await runWithIllustRateLimit(
      'openai::windfarbey',
      async () => {
        attempts++;
        if (attempts === 1) {
          throw new IllustHttpError('HTTP 429: 请 1 秒后重试', 429, 1350);
        }
        return 'image_ok';
      },
      {
        concurrency: 2,
        minIntervalMs: 0,
        sleep: async () => {},
        random: () => 0,
        onRetry: (info) => retryNotices.push(info.attempt),
      },
    );

    expect(okResult).toBe('image_ok');
    expect(attempts).toBe(2);
    expect(retryNotices).toEqual([1]);

    // 401 should NOT retry
    let authAttempts = 0;
    await expect(
      runWithIllustRateLimit(
        'openai::windfarbey',
        async () => {
          authAttempts++;
          throw new IllustHttpError('HTTP 401 Unauthorized', 401, null);
        },
        { minIntervalMs: 0, sleep: async () => {} },
      ),
    ).rejects.toThrow('401');
    expect(authAttempts).toBe(1);
  });
});
