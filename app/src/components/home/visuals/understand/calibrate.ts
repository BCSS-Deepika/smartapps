/* Dev-only calibration for the Understand monitor (?calibrate=1 on `npm run dev`).
   Draws four draggable corner handles over the photo; dragging re-maps the dashboard live and prints
   the corners in photo pixels, ready to paste into SCREEN in homography.ts. Imported only behind
   import.meta.env.DEV, so it never reaches the production bundle. */
import { PHOTO, type Pt, type Quad } from './homography';

export function calibrate(stage: HTMLElement, quad: Pt[], remap: (q: Quad) => void): void {
  const out = document.createElement('pre');
  out.style.cssText =
    'position:absolute;left:8px;bottom:8px;z-index:9;margin:0;padding:6px 8px;font:11px/1.4 monospace;color:#fff;background:rgba(0,0,0,.75);border-radius:6px;pointer-events:none';
  stage.append(out);
  const print = () => {
    const s = quad.map(([x, y]) => `  [${x.toFixed(1)}, ${y.toFixed(1)}],`).join('\n');
    out.textContent = `SCREEN (TL, TR, BR, BL):\n${s}`;
    console.info(out.textContent);
  };
  quad.forEach((p, i) => {
    const h = document.createElement('div');
    h.style.cssText =
      'position:absolute;z-index:9;width:14px;height:14px;margin:-7px 0 0 -7px;border:2px solid #f0f;border-radius:50%;background:rgba(255,0,255,.25);cursor:move;touch-action:none';
    const place = () => {
      h.style.left = `${(p[0] / PHOTO.w) * 100}%`;
      h.style.top = `${(p[1] / PHOTO.h) * 100}%`;
    };
    place();
    h.addEventListener('pointerdown', (e) => {
      h.setPointerCapture(e.pointerId);
      const move = (ev: PointerEvent) => {
        const b = stage.getBoundingClientRect();
        quad[i] = [((ev.clientX - b.left) / b.width) * PHOTO.w, ((ev.clientY - b.top) / b.height) * PHOTO.h];
        p = quad[i];
        place();
        remap(quad as unknown as Quad);
        print();
      };
      h.addEventListener('pointermove', move);
      h.addEventListener('pointerup', () => h.removeEventListener('pointermove', move), { once: true });
    });
    stage.append(h);
  });
  print();
}
