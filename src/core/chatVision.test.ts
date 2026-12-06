import { describe, expect, it } from 'vitest';
import {
  classifyModelVisionSupport,
  formatFileBytes,
  shouldCompressChatImage,
} from './chatVision';

describe('chatVision pure helpers', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatFileBytes(512)).toBe('512 B');
    expect(formatFileBytes(8400)).toBe('8.2 KB');
    expect(formatFileBytes(2.5 * 1024 * 1024)).toBe('2.50 MB');
  });

  it('compresses oversized static images while keeping GIF animations and SVGs untouched', () => {
    expect(shouldCompressChatImage({ type: 'image/gif', size: 3 * 1024 * 1024 })).toBe(false);
    expect(shouldCompressChatImage({ type: 'image/svg+xml', size: 800 * 1024 })).toBe(false);
    expect(shouldCompressChatImage({ type: 'image/png', size: 120 * 1024 })).toBe(false);
    expect(shouldCompressChatImage({ type: 'image/png', size: 600 * 1024 })).toBe(true);
    expect(shouldCompressChatImage({ type: 'image/jpeg', size: 2 * 1024 * 1024 })).toBe(true);
  });

  it('distinguishes multimodal models from text-only models like DeepSeek R1/V3 to prevent 400 errors', () => {
    expect(classifyModelVisionSupport('claude-sonnet-4-5-20250929')).toBe('supported');
    expect(classifyModelVisionSupport('gemini-2.5-pro')).toBe('supported');
    expect(classifyModelVisionSupport('gpt-4o-mini')).toBe('supported');
    expect(classifyModelVisionSupport('grok-3')).toBe('supported');
    expect(classifyModelVisionSupport('Qwen/Qwen2.5-VL-72B-Instruct')).toBe('supported');
    expect(classifyModelVisionSupport('deepseek-vl2')).toBe('supported');

    expect(classifyModelVisionSupport('deepseek-reasoner')).toBe('text-only');
    expect(classifyModelVisionSupport('deepseek-chat')).toBe('text-only');
    expect(classifyModelVisionSupport('deepseek-ai/DeepSeek-R1')).toBe('text-only');
    expect(classifyModelVisionSupport('qwq-32b')).toBe('text-only');

    expect(classifyModelVisionSupport('my-custom-relay-alias')).toBe('unknown');
  });
});
