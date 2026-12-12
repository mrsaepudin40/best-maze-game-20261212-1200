// Particles: firefly motes around the lantern, chalk dust, thorn
// petals, and the golden burst when the gate opens.

export class ParticleField {
  constructor() {
    this.particles = [];
  }

  spawn(x, y, options = {}) {
    const {
      count = 10, color = "#ffd97a", speed = 1.6, life = 0.8,
      size = 3, gravity = -0.4, spread = Math.PI * 2, angle = -Math.PI / 2,
    } = options;
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.35 + Math.random() * 0.85);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: life * (0.6 + Math.random() * 0.7),
        age: 0,
        size: size * (0.6 + Math.random() * 0.9),
        color, gravity,
      });
    }
  }

  fireflyBurst(x, y) {
    this.spawn(x, y, { count: 26, color: "#b8ff9e", speed: 2.2, life: 1.0, size: 3.4 });
    this.spawn(x, y, { count: 12, color: "#fff3b0", speed: 1.2, life: 1.3, size: 2.4 });
  }

  chalkDust(x, y) {
    this.spawn(x, y, { count: 12, color: "#fdf6e3", speed: 0.8, life: 0.6, size: 2.6, gravity: 0.5 });
  }

  thornPetals(x, y) {
    this.spawn(x, y, { count: 16, color: "#c94f7c", speed: 1.8, life: 0.8, size: 3.2, gravity: 1.6 });
  }

  gateBurst(x, y) {
    this.spawn(x, y, { count: 60, color: "#ffd97a", speed: 3.2, life: 1.5, size: 3.8 });
    this.spawn(x, y, { count: 34, color: "#8fd6a4", speed: 2.3, life: 1.7, size: 3 });
    this.spawn(x, y, { count: 22, color: "#fff3b0", speed: 1.5, life: 2.0, size: 2.4 });
  }

  lanternMotes(x, y, dt) {
    if (Math.random() < dt * 7) {
      this.spawn(x + (Math.random() - 0.5) * 0.7, y + (Math.random() - 0.5) * 0.7, {
        count: 1, color: "#ffdf8e", speed: 0.22, life: 1.6, size: 2, gravity: -0.25,
      });
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
  }

  draw(ctx, toScreen) {
    for (const p of this.particles) {
      const fade = 1 - p.age / p.life;
      const s = toScreen(p.x, p.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade) * 0.95;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(s.x, s.y, p.size * (0.5 + fade * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
