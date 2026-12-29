export default class PhotoTilt {
  constructor({ element }) {
    this.element = element;

    this.maxRotation = 6;
    this.lift = 18;

    this.controller = new AbortController();

    this.setEvents();
  }

  setEvents() {
    const options = {
      signal: this.controller.signal,
    };

    this.element.addEventListener(
      "pointermove",
      (event) => this.handleMove(event),
      options,
    );

    this.element.addEventListener("pointerleave", () => this.reset(), options);

    this.element.addEventListener("pointercancel", () => this.reset(), options);
  }

  handleMove(event) {
    if (event.pointerType === "touch") return;

    const rect = this.element.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const normalizedX = x * 2 - 1;
    const normalizedY = y * 2 - 1;

    const rotationX = -normalizedY * this.maxRotation;
    const rotationY = normalizedX * this.maxRotation;

    this.element.style.setProperty("--tilt-x", `${rotationX}deg`);

    this.element.style.setProperty("--tilt-y", `${rotationY}deg`);

    this.element.style.setProperty("--photo-lift", `${this.lift}px`);
  }

  reset() {
    this.element.style.setProperty("--tilt-x", "0deg");

    this.element.style.setProperty("--tilt-y", "0deg");

    this.element.style.setProperty("--photo-lift", "0px");
  }

  destroy() {
    this.controller.abort();

    this.reset();
  }
}
