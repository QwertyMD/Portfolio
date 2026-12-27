// One input source for every world: pointer, wheel, keyboard and on-screen keys.

const GAME_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);

const isTyping = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
const isControl = (el) => el && el !== document.body && el.closest?.("button, a, [role=dialog]");

export class Input {
  constructor(el) {
    this.el = el;
    this.x = 0; // -1..1, left to right
    this.y = 0; // -1..1, bottom to top
    this.px = 0;
    this.py = 0;
    this.dx = 0;
    this.dy = 0;
    this.wheel = 0;
    this.down = false;
    this.touch = matchMedia("(pointer: coarse)").matches;
    this.moved = false;
    this.keys = new Set();
    this.pressed = new Set();
    this.tap = null;
    this.enabled = true;
    this.dragDistance = 0;
    this.abort = new AbortController();
    const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { signal: this.abort.signal, ...opts });

    on(window, "pointermove", (e) => {
      if (e.pointerType === "touch" && !this.down) return;
      const nx = (e.clientX / innerWidth) * 2 - 1;
      const ny = 1 - (e.clientY / innerHeight) * 2;
      if (this.down) {
        this.dx += e.clientX - this.px;
        this.dy += e.clientY - this.py;
        this.dragDistance += Math.hypot(e.clientX - this.px, e.clientY - this.py);
      }
      this.set(nx, ny, e);
      this.moved = true;
    });
    on(el, "pointerdown", (e) => {
      if (!this.enabled) return;
      this.touch = e.pointerType === "touch";
      this.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, e);
      this.down = true;
      this.dragDistance = 0;
      this.downAt = performance.now();
    });
    on(window, "pointerup", () => {
      if (this.down && this.dragDistance < 10 && performance.now() - this.downAt < 450) {
        this.tap = { x: this.x, y: this.y, px: this.px, py: this.py };
      }
      this.down = false;
    });
    on(window, "pointercancel", () => (this.down = false));
    on(el, "wheel", (e) => {
      e.preventDefault();
      if (this.enabled) this.wheel += e.deltaY * (e.deltaMode === 1 ? 30 : 1);
    }, { passive: false });
    on(window, "keydown", (e) => {
      if (!this.enabled || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (isControl(e.target) && (e.code === "Space" || e.code === "Enter")) return;
      if (GAME_KEYS.has(e.code)) e.preventDefault();
      if (!e.repeat) this.press(e.code);
    });
    on(window, "keyup", (e) => this.release(e.code));
    on(window, "blur", () => this.keys.clear());
  }

  set(nx, ny, e) {
    this.x = nx;
    this.y = ny;
    this.px = e.clientX;
    this.py = e.clientY;
  }

  press(code) {
    this.keys.add(code);
    this.pressed.add(code);
  }

  release(code) {
    this.keys.delete(code);
  }

  held(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  hit(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  axis(neg, pos) {
    return (this.held(...pos) ? 1 : 0) - (this.held(...neg) ? 1 : 0);
  }

  // Called after each world update so deltas and presses last one frame.
  endFrame() {
    this.dx = this.dy = this.wheel = 0;
    this.tap = null;
    this.pressed.clear();
  }

  dispose() {
    this.abort.abort();
  }
}

export const LEFT = ["ArrowLeft", "KeyA"];
export const RIGHT = ["ArrowRight", "KeyD"];
export const UP = ["ArrowUp", "KeyW"];
export const DOWN = ["ArrowDown", "KeyS"];
