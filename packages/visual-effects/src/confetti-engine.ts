/**
 * One requestAnimationFrame loop for every confetti burst and sunburst. No worker, no timer per CTA: instances share
 * the scheduler, a global particle cap, and a visibility listener, all released when the last instance unmounts.
 */
const MAX_PER_BURST = 90;
const MAX_TOTAL = 240;
const CANVAS_MARGIN_REM = 7;
const EDGE_FADE = 96;
const COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a78bfa', '#ec4899'] as const;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  readonly life: number;
  readonly size: number;
  readonly color: string;
  rotation: number;
  readonly spin: number;
  readonly round: boolean;
}

interface Rays {
  readonly element: HTMLElement;
  readonly baseOpacity: number;
  progress: number;
  opacity: number;
  phase: 'expanding' | 'fading';
}

interface Instance {
  readonly canvas: HTMLCanvasElement;
  readonly context: CanvasRenderingContext2D;
  readonly anchor: HTMLElement;
  particles: Particle[];
  sunburst: HTMLElement | null;
  rays: Rays | undefined;
  active: boolean;
  angle: number;
  last: number;
  width: number;
  height: number;
  ratio: number;
}

/** One CTA's controller: each activation appends particles, it never clears those already in flight. */
export interface ConfettiController {
  setActive(active: boolean): void;
  setSunburst(element: HTMLElement | null): void;
  destroy(): void;
}

const instances = new Set<Instance>();
let frame = 0;
let listening = false;

const between = (min: number, max: number): number => min + Math.random() * (max - min);

function resize(instance: Instance): void {
  const { anchor, canvas, context } = instance;
  const box = anchor.getBoundingClientRect();
  const margin = CANVAS_MARGIN_REM * (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
  const width = (box.width || anchor.clientWidth) + margin * 2;
  const height = (box.height || anchor.clientHeight) + margin * 2;

  const ratio = window.devicePixelRatio || 1;

  const bitmapWidth = Math.round(width * ratio);

  const bitmapHeight = Math.round(height * ratio);

  canvas.style.left = `${String(box.left - margin)}px`;
  canvas.style.top = `${String(box.top - margin)}px`;
  canvas.style.width = `${String(width)}px`;
  canvas.style.height = `${String(height)}px`;

  if (instance.width !== width || instance.height !== height) {
    const x = (width - instance.width) / 2;
    const y = (height - instance.height) / 2;

    for (const particle of instance.particles) {
      particle.x += x;
      particle.y += y;
    }

    instance.width = width;
    instance.height = height;
  }

  if (canvas.width === bitmapWidth && canvas.height === bitmapHeight && instance.ratio === ratio) return;

  canvas.width = bitmapWidth;
  canvas.height = bitmapHeight;
  instance.ratio = ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function spawn(instance: Instance): void {
  const total = [...instances].reduce((count, other) => count + other.particles.length, 0);
  const count = Math.min(MAX_PER_BURST, Math.max(0, MAX_TOTAL - total));

  for (let index = 0; index < count; index += 1) {
    const angle = between(0, Math.PI * 2);
    const speed = between(100, 300);

    instance.particles.push({
      x: instance.width / 2,
      y: instance.height / 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: between(1.2, 2.4),
      size: between(3, 8),
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0],
      rotation: between(0, Math.PI * 2),
      spin: between(-8, 8),
      round: Math.random() > 0.65,
    });
  }
}

function drawParticles(instance: Instance, seconds: number): void {
  const { context, particles } = instance;

  context.clearRect(0, 0, instance.width, instance.height);

  for (const particle of particles) {
    particle.age += seconds;

    if (particle.age >= particle.life) continue;

    particle.x += particle.vx * seconds;
    particle.y += particle.vy * seconds;
    particle.vy += 360 * seconds;
    particle.rotation += particle.spin * seconds;

    const distance = Math.min(particle.x, particle.y, instance.width - particle.x, instance.height - particle.y);

    const edge = Math.min(1, Math.max(0, distance) / EDGE_FADE);
    const opacity = (1 - particle.age / particle.life) * edge;

    context.save();
    context.globalAlpha = opacity;
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.fillStyle = particle.color;
    context.beginPath();

    if (particle.round) context.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
    else context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);

    context.fill();
    context.restore();
  }

  instance.particles = particles.filter((particle) => particle.age < particle.life);
}

function positionRays(instance: Instance): { readonly x: number; readonly y: number } {
  const box = instance.anchor.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;

  if (instance.sunburst !== null) {
    instance.sunburst.style.left = `${String(x)}px`;
    instance.sunburst.style.top = `${String(y)}px`;
  }

  return { x, y };
}

function drawRays(instance: Instance, seconds: number): void {
  const rays = instance.rays;

  if (rays === undefined) return;

  const { element, phase } = rays;

  rays.progress = Math.min(1, rays.progress + seconds * 0.75);
  rays.opacity =
    phase === 'expanding' ? Math.min(1, rays.opacity + seconds * 1.5) : Math.max(0, rays.opacity - seconds * 1.5);

  const size = Math.min(element.clientWidth, element.clientHeight) || 1;
  const { x, y } = positionRays(instance);
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 1.1;
  const scale = (radius * 2) / size;

  instance.angle = (instance.angle + seconds * 15) % 360;
  element.style.scale = String(rays.progress * scale);
  element.style.rotate = `${String(instance.angle)}deg`;
  element.style.opacity = String(rays.baseOpacity * rays.opacity);

  if (phase === 'fading' && rays.opacity === 0) {
    element.style.removeProperty('opacity');
    element.removeAttribute('data-active');
    instance.rays = undefined;
  }
}

function activateRays(instance: Instance): void {
  const element = instance.sunburst;

  if (element === null) return;

  if (instance.rays === undefined) {
    instance.rays = {
      element,
      baseOpacity: Number.parseFloat(getComputedStyle(element).opacity) || 0.04,
      progress: 0,
      opacity: 0,
      phase: 'expanding',
    };
    element.style.opacity = '0';
    element.style.scale = '0';
    positionRays(instance);
    element.setAttribute('data-active', '');
  } else instance.rays.phase = 'expanding';
}

function clearRays(instance: Instance): void {
  if (instance.rays === undefined) return;

  instance.rays.element.style.removeProperty('opacity');
  instance.rays.element.removeAttribute('data-active');
  instance.rays = undefined;
}

function draw(instance: Instance, time: number): void {
  if (instance.particles.length === 0 && instance.rays === undefined) {
    instance.last = time;

    return;
  }

  const seconds = instance.last === 0 ? 0 : Math.min(0.05, (time - instance.last) / 1000);

  instance.last = time;
  resize(instance);
  drawParticles(instance, seconds);
  drawRays(instance, seconds);
}

function schedule(): void {
  if (frame !== 0 || document.visibilityState === 'hidden') return;

  const alive = [...instances].some((instance) => instance.particles.length > 0 || instance.rays !== undefined);

  if (alive) frame = requestAnimationFrame(step);
}

function step(time: number): void {
  frame = 0;

  if (document.visibilityState === 'hidden') return;

  for (const instance of instances) draw(instance, time);

  schedule();
}

function listen(): void {
  if (listening) return;

  listening = true;
  document.addEventListener('visibilitychange', schedule);
}

function stop(): void {
  cancelAnimationFrame(frame);
  frame = 0;

  if (listening) {
    document.removeEventListener('visibilitychange', schedule);
    listening = false;
  }
}

/**
 * Creates a CTA's confetti and sunburst controller. Every activation appends a burst, overlapping the previous ones.
 *
 * @param canvas - The decorative canvas around the CTA.
 * @param rays - The decorative sunburst element centered on the same CTA, or `null` for confetti alone.
 * @param anchor - The CTA whose box positions and sizes the canvas, or the canvas itself by default.
 * @returns The controller: `setActive` starts or fades a burst, `destroy` removes every reference and running frame.
 */
export function createConfetti(
  canvas: HTMLCanvasElement,
  rays: HTMLElement | null,
  anchor: HTMLElement = canvas,
): ConfettiController {
  const context = canvas.getContext('2d');

  if (context === null) return { setActive: () => undefined, setSunburst: () => undefined, destroy: () => undefined };

  const instance: Instance = {
    canvas,
    context,
    anchor,
    particles: [],
    sunburst: rays,
    rays: undefined,
    active: false,
    angle: 0,
    last: 0,
    width: 0,
    height: 0,
    ratio: 1,
  };

  resize(instance);
  instances.add(instance);
  listen();

  return {
    setActive(active) {
      if (instance.active === active) {
        schedule();

        return;
      }

      instance.active = active;

      if (active) {
        resize(instance);
        activateRays(instance);
        spawn(instance);
      } else if (instance.rays !== undefined) instance.rays.phase = 'fading';

      schedule();
    },
    setSunburst(element) {
      if (instance.sunburst === element) return;

      clearRays(instance);
      instance.sunburst = element;

      if (instance.active) activateRays(instance);

      schedule();
    },
    destroy() {
      clearRays(instance);
      instance.sunburst = null;
      context.clearRect(0, 0, instance.width, instance.height);
      instances.delete(instance);

      if (instances.size === 0) stop();
      else schedule();
    },
  };
}
