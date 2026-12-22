import { expect, it } from 'vitest';
import { moveImage } from './ZoomImage';

const box = { left: 0, top: 0, width: 300, height: 400 } as DOMRect;
const start = { x: 100, y: 220, distance: 40 };
const initial = { scale: 1, x: 0, y: 0 };

it('anchors a pinch on the finger midpoint and follows its motion', () => {
  expect(moveImage(initial, start, {x:110, y:230, distance:80}, box))
    .toEqual({ scale:2, x:60, y:-10 });
});

it('pans with one finger, clamps edges and recenters on zoom out', () => {
  const zoom = {scale:2, x:0, y:0};
  const large = {...box, left:-150, top:-200, width:600, height:800} as DOMRect;
  const finger = {...start, distance:0};
  const moved = moveImage(zoom, finger, {...finger, x:500, y:240}, large);
  expect(moved).toEqual({scale:2, x:150, y:20});
  expect(moveImage(moved, start, {...start, distance:5}, large)).toEqual(initial);
  expect(moveImage(initial, start, {...start, distance:500}, box).scale).toBe(6);
});
