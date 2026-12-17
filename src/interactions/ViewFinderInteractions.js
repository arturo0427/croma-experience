import { capturePhoto } from "./utils/capturePhoto.js";
import CaptureMotion from "../motion/CaptureMotion.js";
import { applyPhotoTreatment } from "./utils/applyPhotoTreatment.js";
import { createPhotoExport } from "./utils/exportPhoto.js";

export default class ViewfinderInteraction {
  constructor({ stage }) {
    this.element = stage.querySelector(".viewfinder");
    this.frame = this.element.querySelector(".viewfinder__frame");

    this.position = {
      x: 0.5,
      y: 0.5,
    };

    this.ratios = {
      "3:2": 3 / 2,
      "1:1": 1,
      "4:5": 4 / 5,
    };

    this.ratio = "3:2";
    this.zoom = 1;

    this.ratioButtons = this.element.querySelectorAll("[data-ratio]");
    this.zoomInput = this.element.querySelector("#viewfinder-zoom");
    this.zoomOutput = this.element.querySelector(
      'output[for="viewfinder-zoom"]',
    );

    this.active = false;
    this.drag = null;

    this.controller = new AbortController();

    this.image = stage.querySelector(".discovery__image");

    this.captureButton = this.element.querySelector(".viewfinder__capture");

    this.preview = this.element.querySelector(".viewfinder__preview");

    this.status = this.element.querySelector(".viewfinder__status");

    this.controls = this.element.querySelector(".viewfinder__controls");

    this.result = this.element.querySelector(".viewfinder__result");

    this.retakeButton = this.element.querySelector(".viewfinder__retake");

    this.exportButton = this.element.querySelector(".viewfinder__export");

    this.exportStatus = this.element.querySelector(
      ".viewfinder__export-status",
    );

    this.captureState = "framing";

    this.captureMotion = new CaptureMotion({
      element: this.element,
    });

    this.originalPhoto = null;
    this.treatment = "original";

    this.treatmentButtons = this.element.querySelectorAll("[data-treatment]");

    this.setEvents();
    this.render();
  }

  setEvents() {
    const options = {
      signal: this.controller.signal,
    };

    this.frame.addEventListener(
      "pointerdown",
      (event) => this.startDrag(event),
      options,
    );

    this.frame.addEventListener(
      "pointermove",
      (event) => this.moveDrag(event),
      options,
    );

    this.frame.addEventListener(
      "pointerup",
      (event) => this.endDrag(event),
      options,
    );

    this.frame.addEventListener(
      "pointercancel",
      (event) => this.endDrag(event),
      options,
    );

    this.frame.addEventListener(
      "lostpointercapture",
      (event) => this.endDrag(event),
      options,
    );

    this.frame.addEventListener(
      "keydown",
      (event) => this.handleKeyboard(event),
      options,
    );

    this.ratioButtons.forEach((button) => {
      button.addEventListener(
        "click",
        () => this.setRatio(button.dataset.ratio),
        options,
      );
    });

    this.zoomInput.addEventListener(
      "input",
      (event) => {
        this.setZoom(Number(event.target.value));
      },
      options,
    );

    this.captureButton.addEventListener("click", () => this.capture(), options);

    this.retakeButton.addEventListener("click", () => this.retake(), options);

    this.treatmentButtons.forEach((button) => {
      button.addEventListener(
        "click",
        () => this.setTreatment(button.dataset.treatment),
        options,
      );
    });

    this.exportButton.addEventListener(
      "click",
      () => this.exportPhoto(),
      options,
    );
  }

  capture() {
    if (!this.active) return;
    if (this.captureState !== "framing") return;

    this.stopDrag();

    this.status.textContent = "";

    try {
      capturePhoto({
        image: this.image,
        frame: this.frame,
        canvas: this.preview,
      });

      const context = this.preview.getContext("2d");

      this.originalPhoto = context.getImageData(
        0,
        0,
        this.preview.width,
        this.preview.height,
      );

      this.treatment = "original";

      this.renderTreatmentButtons();

      this.captureState = "capturing";

      this.frame.inert = true;
      this.controls.inert = true;

      this.captureMotion.play({
        onReveal: () => {
          this.result.hidden = false;
        },

        onComplete: () => {
          if (!this.active) return;

          this.captureState = "revealed";
          this.result.inert = false;

          this.retakeButton.focus({
            preventScroll: true,
          });
        },
      });
    } catch (error) {
      console.error("Photo capture failed:", error);

      this.resetCapture();

      this.status.textContent = "No se pudo capturar la fotografía.";
    }
  }

  startDrag(event) {
    if (!this.active || this.drag || event.button !== 0) return;

    this.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialX: this.position.x,
      initialY: this.position.y,
    };

    this.frame.setPointerCapture(event.pointerId);
  }

  moveDrag(event) {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }

    const availableWidth = this.element.clientWidth - this.frame.offsetWidth;

    const availableHeight = this.element.clientHeight - this.frame.offsetHeight;

    const deltaX = event.clientX - this.drag.startX;
    const deltaY = event.clientY - this.drag.startY;

    this.setPosition(
      this.drag.initialX + deltaX / Math.max(availableWidth, 1),
      this.drag.initialY + deltaY / Math.max(availableHeight, 1),
    );
  }

  endDrag(event) {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }

    this.stopDrag();
  }

  stopDrag() {
    if (!this.drag) return;

    const pointerId = this.drag.pointerId;

    this.drag = null;

    if (this.frame.hasPointerCapture(pointerId)) {
      this.frame.releasePointerCapture(pointerId);
    }
  }

  handleKeyboard(event) {
    if (!this.active) return;

    const step = 0.04;

    const directions = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };

    const direction = directions[event.key];

    if (!direction) return;

    event.preventDefault();

    this.setPosition(
      this.position.x + direction[0],
      this.position.y + direction[1],
    );
  }

  setPosition(x, y) {
    this.position.x = Math.max(0, Math.min(1, x));
    this.position.y = Math.max(0, Math.min(1, y));

    this.render();
  }

  setRatio(ratio) {
    if (!this.active) return;
    if (!Object.hasOwn(this.ratios, ratio)) return;

    this.stopDrag();

    this.ratio = ratio;

    this.render();
  }

  setZoom(zoom) {
    if (!this.active || !Number.isFinite(zoom)) return;

    this.stopDrag();

    this.zoom = Math.max(1, Math.min(2.5, zoom));

    this.render();
  }

  setTreatment(treatment) {
    if (!this.active) return;
    if (this.captureState !== "revealed") return;
    if (!this.originalPhoto) return;
    if (this.treatment === treatment) return;

    applyPhotoTreatment({
      canvas: this.preview,
      original: this.originalPhoto,
      treatment,
    });

    this.treatment = treatment;

    this.renderTreatmentButtons();
  }

  renderTreatmentButtons() {
    this.treatmentButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.treatment === this.treatment),
      );
    });
  }

  render() {
    this.frame.style.setProperty("--frame-x", this.position.x);

    this.frame.style.setProperty("--frame-y", this.position.y);

    this.frame.style.setProperty("--frame-ratio", this.ratios[this.ratio]);

    this.frame.style.setProperty("--frame-zoom", this.zoom);

    this.ratioButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.ratio === this.ratio),
      );
    });

    this.zoomInput.value = this.zoom;

    this.zoomOutput.value = `${this.zoom.toFixed(1)}x`;
  }

  setActive(active) {
    if (this.active === active) return;

    this.active = active;

    this.element.inert = !active;

    this.element.classList.toggle("is-active", active);

    if (!active) {
      this.stopDrag();
      this.resetCapture();
    }
  }

  retake() {
    if (!this.active) return;
    if (this.captureState !== "revealed") return;

    this.resetCapture();

    this.frame.focus({
      preventScroll: true,
    });
  }

  resetCapture() {
    this.captureMotion.reset();

    this.captureState = "framing";

    this.result.hidden = true;
    this.result.inert = true;

    this.frame.inert = false;
    this.controls.inert = false;

    this.originalPhoto = null;
    this.treatment = "original";

    this.exportButton.disabled = false;
    this.exportStatus.textContent = "";

    this.renderTreatmentButtons();
  }

  async exportPhoto() {
    if (!this.active) return;
    if (this.captureState !== "revealed") return;
    if (this.exportButton.disabled) return;

    const originalPhoto = this.originalPhoto;

    this.exportButton.disabled = true;
    this.exportStatus.textContent = "";

    try {
      const blob = await createPhotoExport(this.preview);

      if (
        !this.active ||
        this.originalPhoto !== originalPhoto ||
        this.captureState !== "revealed"
      ) {
        return;
      }

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = "croma-fotografia.png";

      document.body.appendChild(link);

      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (error) {
      if (this.originalPhoto === originalPhoto) {
        this.exportStatus.textContent = "No se pudo guardar la fotografía.";
      }

      console.error(error);
    } finally {
      if (this.originalPhoto === originalPhoto) {
        this.exportButton.disabled = false;
      }
    }
  }

  destroy() {
    this.setActive(false);
    this.controller.abort();
  }
}
