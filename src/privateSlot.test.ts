import { describe, expect, it } from 'vitest';
import pkg from '../package.json';
import { discardPendingPrivateGeneratedNotices, IS_PRIVATE_EDITION, notifyPrivateGeneratedImages, registerPrivateGeneratedHandler, setPrivateGeneratedReady } from './privateSlot';

const publicBuild = 'starportEdition' in pkg && pkg.starportEdition === 'public';

describe('私有生成通知桥', () => {
  it('公开源码默认关闭私享桥，私库默认开启', () => {
    expect(IS_PRIVATE_EDITION).toBe(!publicBuild);
  });

  it('注册前的通知仅在私享版图库监听就绪后回放一次', () => {
    const received: string[][] = [];
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
    discardPendingPrivateGeneratedNotices();
    notifyPrivateGeneratedImages({ srcs: ['/user/images/early.png'], role: '角色' });
    registerPrivateGeneratedHandler(notice => received.push(notice.srcs));
    setPrivateGeneratedReady(true);
    expect(received).toEqual(publicBuild ? [] : [['/user/images/early.png']]);
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
  });

  it('已注册处理器时，公开版也不缓存或投递图片，私享版等就绪后投递', () => {
    const received: string[][] = [];
    registerPrivateGeneratedHandler(notice => received.push(notice.srcs));
    setPrivateGeneratedReady(false);
    notifyPrivateGeneratedImages({ srcs: ['/user/images/waiting.png'] });
    expect(received).toEqual([]);
    setPrivateGeneratedReady(true);
    expect(received).toEqual(publicBuild ? [] : [['/user/images/waiting.png']]);
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
  });

  it('独立版接管时可以丢弃尚未交给图库的通知', () => {
    const received: string[][] = [];
    registerPrivateGeneratedHandler(notice => received.push(notice.srcs));
    setPrivateGeneratedReady(false);
    notifyPrivateGeneratedImages({ srcs: ['/user/images/standalone.png'] });
    discardPendingPrivateGeneratedNotices();
    setPrivateGeneratedReady(true);
    expect(received).toEqual([]);
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
  });
});
