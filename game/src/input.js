// Keyboard and mouse: WASD/arrows walk, Shift hurries, a click on a
// path walks there, and the panel buttons are real buttons.

export class KeeperInput {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: -1, y: -1 };
    this.clicked = null;
    this.pressed = new Set();
    canvas.addEventListener("keydown", () => {});
    window.addEventListener("keydown", (event) => {
      const k = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener("mousemove", (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * canvas.width / rect.width;
      this.mouse.y = (event.clientY - rect.top) * canvas.height / rect.height;
    });
    canvas.addEventListener("click", (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicked = {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height,
      };
    });
    document.querySelectorAll("#touch-pad button").forEach((button) => {
      const dir = button.dataset.dir;
      const key = { up: "arrowup", down: "arrowdown", left: "arrowleft", right: "arrowright" }[dir];
      button.addEventListener("pointerdown", (e) => { e.preventDefault(); this.keys.add(key); });
      button.addEventListener("pointerup", () => this.keys.delete(key));
      button.addEventListener("pointerleave", () => this.keys.delete(key));
    });
  }

  walkVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has("a") || this.keys.has("arrowleft")) x -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) x += 1;
    if (this.keys.has("w") || this.keys.has("arrowup")) y -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) y += 1;
    if (x && y) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return { x, y };
  }

  hurrying() {
    return this.keys.has("shift");
  }

  takePress(key) {
    if (!this.pressed.has(key)) return false;
    this.pressed.delete(key);
    return true;
  }

  takeClick() {
    const click = this.clicked;
    this.clicked = null;
    return click;
  }

  clearPresses() {
    this.pressed.clear();
  }
}

export function buttonAt(buttons, point) {
  if (!buttons || !point) return null;
  return buttons.find((b) =>
    point.x >= b.x && point.x <= b.x + b.w &&
    point.y >= b.y && point.y <= b.y + b.h) || null;
}
