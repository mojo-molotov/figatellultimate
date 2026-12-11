/**
 * One requestAnimationFrame loop for every confetti burst and sunburst. No worker, no timer per CTA: instances share
 * the scheduler, a global particle cap, and a visibility listener, all released when the last instance unmounts.
 */
const MAX_PER_BURST = 90;
const MAX_TOTAL = 240;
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
  particles: Particle[];
  rays: Rays | undefined;
  active: boolean;
  angle: number;
  last: number;
}

/** One CTA's controller: each activation appends particles, it never clears those already in flight. */
export interface ConfettiController {
  setActive(active: boolean): void;
  destroy(): void;
}

const instances = new Set<Instance>();
let frame = 0;
let listening = false;

const between = (min: number, max: number): number => min + Math.random() * (max - min);

function spawn(instance: Instance): void {
  const total = [...instances].reduce((count, other) => count + other.particles.length, 0);
  const count = Math.min(MAX_PER_BURST, Math.max(0, MAX_TOTAL - total));
  const { canvas } = instance;

  for (let index = 0; index < count; index += 1) {
    const angle = between(0, Math.PI * 2);
    const speed = between(100, 300);

    instance.particles.push({
      x: canvas.clientWidth / 2,
      y: canvas.clientHeight / 2,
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
  const { canvas, context, particles } = instance;

  context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

  for (const particle of particles) {
    particle.age += seconds;

    if (particle.age >= particle.life) continue;

    particle.x += particle.vx * seconds;
    particle.y += particle.vy * seconds;
    particle.vy += 360 * seconds;
    particle.rotation += particle.spin * seconds;

    const opacity = 1 - particle.age / particle.life;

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

function drawRays(instance: Instance, seconds: number): void {
  const rays = instance.rays;

  if (rays === undefined) return;

  const { element, phase } = rays;

  rays.progress = Math.min(1, rays.progress + seconds * 0.75);
  rays.opacity = phase === 'expanding' ? Math.min(1, rays.progress * 2) : Math.max(0, rays.opacity - seconds * 1.5);

  const size = Math.min(element.clientWidth, element.clientHeight) || 1;
  const scale = (Math.hypot(window.innerWidth, window.innerHeight) / size) * 1.1;

  instance.angle = (instance.angle + seconds * 45) % 360;
  element.style.scale = String(rays.progress * scale);
  element.style.rotate = `${String(instance.angle)}deg`;
  element.style.opacity = String(rays.baseOpacity * rays.opacity);

  if (phase === 'fading' && rays.opacity === 0) {
    element.removeAttribute('data-active');
    instance.rays = undefined;
  }
}

function draw(instance: Instance, time: number): void {
  const seconds = instance.last === 0 ? 0 : Math.min(0.05, (time - instance.last) / 1000);

  instance.last = time;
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
 * @param rays - The decorative sunburst element centered on the same CTA.
 * @returns The controller: `setActive` starts or fades a burst, `destroy` removes every reference and running frame.
 */
export function createConfetti(canvas: HTMLCanvasElement, rays: HTMLElement): ConfettiController {
  const context = canvas.getContext('2d');

  if (context === null) return { setActive: () => undefined, destroy: () => undefined };

  const ratio = window.devicePixelRatio || 1;

  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const instance: Instance = { canvas, context, particles: [], rays: undefined, active: false, angle: 0, last: 0 };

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
        if (instance.rays === undefined) {
          instance.rays = {
            element: rays,
            baseOpacity: Number.parseFloat(getComputedStyle(rays).opacity) || 0.04,
            progress: 0,
            opacity: 0,
            phase: 'expanding',
          };
          rays.setAttribute('data-active', '');
        } else instance.rays.phase = 'expanding';

        spawn(instance);
      } else if (instance.rays !== undefined) instance.rays.phase = 'fading';

      schedule();
    },
    destroy() {
      rays.style.opacity = '0';
      rays.removeAttribute('data-active');
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      instances.delete(instance);

      if (instances.size === 0) stop();
      else schedule();
    },
  };
}
