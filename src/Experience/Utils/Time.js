import EventEmitter from "./EventEmitter.js";

export default class Time extends EventEmitter {
  constructor() {
    super();

    this.start = performance.now();
    this.current = this.start;

    this.elapsed = 0;
    this.delta = 16;

    this.animationFrameId = null;
    this.running = true;

    this.tick = this.tick.bind(this);

    this.animationFrameId = window.requestAnimationFrame(this.tick);
  }

  tick(timestamp) {
    this.delta = timestamp - this.current;

    this.current = timestamp;

    this.elapsed = this.current - this.start;

    this.trigger("tick");

    // A tick listener can destroy the experience after a startup failure.
    if (this.running) {
      this.animationFrameId = window.requestAnimationFrame(this.tick);
    }
  }

  destroy() {
    this.running = false;

    if (this.animationFrameId) {
      window.cancelAnimationFrame(this.animationFrameId);
    }

    super.destroy();
  }
}
