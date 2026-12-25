import { expect, it, vi } from 'vitest';
import { ILLUST_WIDE_FIT_OPTIONS } from '../core/illust';
import { updateIllustConfig } from '../tools/illust/engine';
import { IllustWideFitSelect } from './IllustWideFitSelect';
import { RspSortPair } from './pages/rspShared';

vi.mock('../tools/illust/engine', () => ({ updateIllustConfig: vi.fn() }));

it('宽图排布沿用五种显示名和默认值，只写入选中的模式', () => {
  const select = IllustWideFitSelect({});
  expect(select.props.value).toBe('compact');
  expect(select.props.children).toHaveLength(5);
  ILLUST_WIDE_FIT_OPTIONS.forEach(({ id, label }, index) => {
    expect(select.props.children[index].props).toMatchObject({ value: id, children: label });
    expect(IllustWideFitSelect({ value: id }).props.value).toBe(id);
    select.props.onChange({ currentTarget: { value: id } });
    expect(updateIllustConfig).toHaveBeenNthCalledWith(index + 1, { wideFitMode: id });
  });
  expect(updateIllustConfig).toHaveBeenCalledTimes(5);
});

it('排序按钮分别保留首尾限制、只读状态和移动方向', () => {
  const onMove = vi.fn();
  for (const upDisabled of [false, true]) {
    for (const downDisabled of [false, true]) {
      const [up, down] = RspSortPair({ upDisabled, downDisabled, onMove }).props.children;
      expect(up.props).toMatchObject({ disabled: upDisabled, 'aria-label': '上移', 'data-stn-intent': 'move' });
      expect(down.props).toMatchObject({ disabled: downDisabled, 'aria-label': '下移', 'data-stn-intent': 'move' });
      if (!upDisabled) up.props.onClick();
      if (!downDisabled) down.props.onClick();
    }
  }
  expect(onMove.mock.calls).toEqual([[-1], [1], [-1], [1]]);
});
