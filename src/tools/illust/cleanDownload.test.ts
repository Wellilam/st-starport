import { expect, it, vi } from 'vitest';
import { downloadCleanImage, downloadOriginalImage } from './cleanDownload';
import { saveSingleBlob } from '../../st/saveFile';
import { toast } from '../../st/st';

vi.mock('../../st/saveFile', () => ({ saveSingleBlob: vi.fn() }));
vi.mock('../../st/st', () => ({ toast: vi.fn() }));
const load = vi.hoisted(() => vi.fn(() => { throw new Error('清理模块不可用'); }));
vi.mock('../../core/naiMeta', () => load());

it('原图下载无需清理模块，纯净下载加载失败时提示且不保存原图', async () => {
  const original = new Blob(['private']);
  vi.stubGlobal('fetch', vi.fn(async () => new Response(original)));
  try {
    await downloadOriginalImage('/user/images/a.png', 'a');
    expect(saveSingleBlob).toHaveBeenCalledOnce();
    expect(load).not.toHaveBeenCalled();
    expect(await downloadCleanImage(original, 'a')).toBe(false);
    expect(load).toHaveBeenCalledOnce();
    expect(toast).toHaveBeenCalledWith('error', expect.stringContaining('去元数据导出失败'));
    expect(saveSingleBlob).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
