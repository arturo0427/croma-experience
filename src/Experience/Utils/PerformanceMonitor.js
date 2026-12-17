export default class PerformanceMonitor {
  constructor(renderer) {
    this.renderer = renderer;

    this.panel = document.createElement("pre");
    this.panel.className = "performance-monitor";
    this.panel.textContent = "Midiendo…";

    document.body.appendChild(this.panel);

    this.reset = () => {
      this.start = null;
      this.previous = null;
      this.frames = 0;
      this.maxGap = 0;
    };

    this.reset();

    document.addEventListener("visibilitychange", this.reset);
  }

  update() {
    if (document.hidden) return;

    const now = performance.now();

    if (this.start === null) {
      this.start = now;
      this.previous = now;

      return;
    }

    this.maxGap = Math.max(this.maxGap, now - this.previous);

    this.previous = now;

    this.frames++;

    const elapsed = now - this.start;

    if (elapsed < 1000) return;

    const fps = Math.round((this.frames * 1000) / elapsed);

    const { render, memory } = this.renderer.info;

    this.panel.textContent = [
      `${fps} FPS · Pico ${this.maxGap.toFixed(1)} ms`,
      `Dibujos ${render.calls} · Triángulos ${render.triangles}`,
      `Texturas ${memory.textures} · DPR ${this.renderer.getPixelRatio()}`,
    ].join("\n");

    this.start = now;
    this.frames = 0;
    this.maxGap = 0;
  }

  destroy() {
    document.removeEventListener("visibilitychange", this.reset);

    this.panel.remove();
  }
}
