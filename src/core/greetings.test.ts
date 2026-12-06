import { describe, expect, it } from 'vitest';
import {
  buildGreetingPreviewText,
  parseGreetingMetaAndBody,
  serializeGreetingMetaAndBody,
} from './greetings';

describe('greetings metadata parser & serializer', () => {
  it('parses full and shorthand HTML comment metadata cleanly', () => {
    const raw = [
      '<!-- g: 校园线 -->',
      '<!-- t: 雨夜图书馆 -->',
      '<!-- desc: 初次相遇于闭馆前十分钟 -->',
      '',
      '窗外的雨敲打着彩绘玻璃。',
    ].join('\n');

    const parsed = parseGreetingMetaAndBody(raw);
    expect(parsed.group).toBe('校园线');
    expect(parsed.title).toBe('雨夜图书馆');
    expect(parsed.desc).toBe('初次相遇于闭馆前十分钟');
    expect(parsed.body).toBe('窗外的雨敲打着彩绘玻璃。');
  });

  it('round-trips metadata and body via serializeGreetingMetaAndBody', () => {
    const out = serializeGreetingMetaAndBody({
      title: '天台重逢',
      desc: '三年后',
      group: '现代IF',
      body: '风吹起衣角。',
    });
    const reparsed = parseGreetingMetaAndBody(out);
    expect(reparsed).toMatchObject({
      title: '天台重逢',
      desc: '三年后',
      group: '现代IF',
      body: '风吹起衣角。',
    });
  });

  it('strips inline HTML/style blocks when building preview text', () => {
    const preview = buildGreetingPreviewText({
      body: '<style>.box{color:red}</style><div class="box">你好，旅行者！</div>',
    });
    expect(preview).toBe('你好，旅行者！');
  });
});
