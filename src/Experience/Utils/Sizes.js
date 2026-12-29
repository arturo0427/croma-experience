import EventEmitter from "./EventEmitter.js";

const MAX_PIXEL_RATIO = 1.5;

export default class Sizes extends EventEmitter {
  constructor() {
    super();

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

    this.handleResize = this.handleResize.bind(this);

    window.addEventListener("resize", this.handleResize);
  }

  handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

    if (
      this.width === width &&
      this.height === height &&
      this.pixelRatio === pixelRatio
    ) {
      return;
    }

    this.width = width;
    this.height = height;
    this.pixelRatio = pixelRatio;

    this.trigger("resize");
  }

  destroy() {
    window.removeEventListener("resize", this.handleResize);

    super.destroy();
  }
}
