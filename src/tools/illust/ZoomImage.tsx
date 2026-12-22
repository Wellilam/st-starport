import { useRef } from 'preact/hooks';
import './zoomImage.css';

type Gesture = { x: number; y: number; distance: number };
type View = { x: number; y: number; scale: number };

function gesture(touches: TouchList): Gesture {
  const a = touches[0], b = touches[1] ?? a;
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
    distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
}

// Keep the same image point under the fingers, bounded by the unscaled frame.
export function moveImage(view: View, from: Gesture, to: Gesture, box: DOMRect): View {
  const scale = from.distance ? Math.min(6, Math.max(1, view.scale * to.distance / from.distance)) : view.scale;
  const ratio = scale / view.scale;
  const axis = (start: number, end: number, center: number, size: number, offset: number) => {
    const limit = size / view.scale * (scale - 1) / 2;
    const next = offset + end - start + (1 - ratio) * (start - center);
    return Math.max(-limit, Math.min(limit, next));
  };
  return {
    scale,
    x: axis(from.x, to.x, box.left + box.width / 2, box.width, view.x),
    y: axis(from.y, to.y, box.top + box.height / 2, box.height, view.y),
  };
}

export function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const last = useRef<Gesture | null>(null);
  const view = useRef<View>({ x: 0, y: 0, scale: 1 });
  const resetTouches = (event: TouchEvent) => {
    last.current = event.targetTouches.length ? gesture(event.targetTouches) : null;
  };
  return <img class="stm-zoom-image" src={src} alt={alt} referrerPolicy="no-referrer"
    onTouchStart={resetTouches} onTouchEnd={resetTouches} onTouchCancel={resetTouches}
    onTouchMove={event => {
      if (!last.current) return;
      const image = event.currentTarget;
      const next = gesture(event.targetTouches);
      view.current = moveImage(view.current, last.current, next, image.getBoundingClientRect());
      last.current = next;
      const { x, y, scale } = view.current;
      image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }} />;
}
