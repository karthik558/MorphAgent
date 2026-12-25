'use client';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const { sin, cos, PI, hypot } = Math;
type Vec = [number, number, number];
const cross = ([x, y, z]: Vec, [a, b, c]: Vec): Vec => [y * c - z * b, z * a - x * c, x * b - y * a];
const unit = (v: Vec): Vec => v.map((x) => x / hypot(...v)) as Vec;
const rings = 240,
  sides = 48;
function mesh() {
  // Sweep a circular cross-section along a closed trefoil.
  return Array.from({ length: rings * sides }, (_, i) => {
    const t = (2 * PI * Math.floor(i / sides)) / rings,
      u = (2 * PI * (i % sides)) / sides;
    const center: Vec = [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.08 * sin(3 * t)];
    const tangent = unit([cos(t) + 4 * cos(2 * t), -sin(t) + 4 * sin(2 * t), -3.24 * cos(3 * t)]);
    const a = unit(cross(tangent, [0, 0, 1])),
      b = cross(tangent, a);
    const normal = a.map((x, j) => x * cos(u) + b[j] * sin(u)) as Vec;
    return { point: center.map((x, j) => x + 0.74 * normal[j]) as Vec, normal };
  });
}
export default function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const phase = useRef(0);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPlaying(!media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext('2d')!;
    const vertices = mesh();
    let frame = 0,
      last = 0,
      visible = false,
      aimX = 0,
      aimY = 0,
      tx = 0,
      ty = 0;
    function draw() {
      const s = el.width;
      ctx.clearRect(0, 0, s, s);
      const t = phase.current;
      const x = 0.18 + 0.22 * sin(t) + ty,
        y = -0.22 + 0.23 * sin(0.75 * t) + tx,
        z = 0.31 + 0.18 * sin(0.55 * t);
      const cx = cos(x),
        sx = sin(x),
        cy = cos(y),
        sy = sin(y),
        cz = cos(z),
        sz = sin(z);
      function rotate([a, b, c]: Vec): Vec {
        const d = b * cx - c * sx,
          e = b * sx + c * cx,
          f = a * cy + e * sy;
        return [f * cz - d * sz, f * sz + d * cz, -a * sy + e * cy];
      }
      const nodes = vertices.map(({ point, normal }) => {
        const [x, y, z] = rotate(point),
          [nx, ny, nz] = rotate(normal);
        const k = (s * 0.123 * 13) / (13 - z);
        return { x: s * 0.5 + x * k, y: s * 0.51 + y * k, z, nx, ny, nz };
      });
      const faces = [];
      for (let i = 0; i < nodes.length; i++) {
        const j = (i + 1) % sides === 0 ? i + 1 - sides : i + 1;
        const a = nodes[i],
          b = nodes[j],
          c = nodes[(j + sides) % nodes.length],
          d = nodes[(i + sides) % nodes.length];
        if ((b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) < 0) continue;
        faces.push({ a, b, c, d, depth: a.z + c.z, i });
      }
      faces.sort((a, b) => a.depth - b.depth);
      ctx.lineWidth = s / 1100;
      for (const { a, b, c, d, depth, i } of faces) {
        const light = Math.max(0, -a.nx * 0.48 - a.ny * 0.68 + a.nz * 0.55);
        const rim = Math.pow(1 - Math.abs(a.nz), 2);
        const power = (0.58 + depth * 0.104) * (0.29 + 0.75 * light + 0.85 * rim);
        const spec = Math.pow(light, 20) * 0.65 + rim * 0.13;
        const red = Math.min(255, Math.round(310 * power + 16));
        const green = Math.round(8 + power * 25 + spec * 170);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fillStyle = 'rgb(' + red + ',' + green + ',' + (green + 4) + ')';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,99,100,' + Math.min(0.86, power * 0.84) + ')';
        ctx.stroke();
        if (i % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(d.x, d.y);
          ctx.strokeStyle = 'rgba(35,0,4,.45)';
          ctx.stroke();
        }
      }
    }
    function tick(now: number) {
      if (!visible) return;
      if (now - last >= 48) {
        if (playing) phase.current += Math.min(now - last, 100) * 0.00053;
        tx += (aimX - tx) * 0.18;
        ty += (aimY - ty) * 0.18;
        draw();
        last = now;
      }
      if (playing) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) {
        draw();
        if (playing) frame = requestAnimationFrame(tick);
      }
    });
    const resize = new ResizeObserver(() => {
      el.width = el.height = Math.min(1200, Math.round(el.clientWidth * window.devicePixelRatio));
      draw();
    });
    el.onpointermove = (e) => {
      aimX = (e.offsetX / el.clientWidth - 0.5) * 0.7;
      aimY = (0.5 - e.offsetY / el.clientHeight) * 0.7;
    };
    el.onpointerleave = () => {
      aimX = aimY = 0;
    };
    observer.observe(el);
    resize.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      el.onpointermove = el.onpointerleave = null;
    };
  }, [playing]);
  return (
    <div className="art">
      <div className="orbit" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <canvas aria-hidden="true" ref={canvas} />
      <button
        aria-label={playing ? 'Pause animation' : 'Play animation'}
        onClick={() => setPlaying(!playing)}
      >
        {playing ? <Pause /> : <Play />}
      </button>
    </div>
  );
}
