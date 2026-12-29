import { capturePhoto } from "./utils/capturePhoto.js";
import CaptureMotion from "../motion/CaptureMotion.js";
import { applyPhotoTreatment } from "./utils/applyPhotoTreatment.js";
import { createPhotoExport } from "./utils/exportPhoto.js";

export default class ViewfinderInteraction {
  constructor({ stage, onPhotoChange }) {
    this.onPhotoChange = onPhotoChange;
    this.element = stage.querySelector(".viewfinder");
    this.frame = this.element.querySelector(".viewfinder__frame");
    this.positionStatus = this.element.querySelector("#viewfinder-position");
    this.focusReturn = document.querySelector(".site-header__brand");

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
    this.focusTimeout = null;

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
    this.captureOwnsFocus = false;
    this.captureDetails = null;
    this.suppressClick = false;

    this.captureMotion = new CaptureMotion({
      element: this.element,
    });

    this.originalPhoto = null;
    this.treatment = "original";

    this.treatmentButtons = this.element.querySelectorAll("[data-treatment]");

    try {
      this.setEvents();
      this.render();
    } catch (error) {
      this.controller.abort();
      throw error;
    }
  }

  setEvents() {
    const options = {
      signal: this.controller.signal,
    };

    this.element.addEventListener("pointerdown", () => {
      this.suppressClick = false;
    }, options);
    this.element.addEventListener("click", (event) => this.placeFrame(event), options);
    this.element.addEventListener("focusout", (event) => {
      if (!this.element.contains(event.relatedTarget)) this.captureOwnsFocus = false;
    }, options);
    document.addEventListener("pointerdown", (event) => {
      if (!this.element.contains(event.target)) this.captureOwnsFocus = false;
    }, options);
    window.addEventListener("blur", () => {
      this.captureOwnsFocus = false;
    }, options);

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

    this.captureButton.addEventListener("click", (event) => this.capture(event), options);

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

  capture(event) {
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

      this.captureDetails = {
        ratio: this.ratio,
        zoom: this.zoom,
        position: { ...this.position },
      };
      this.describePhoto();

      this.renderTreatmentButtons();

      this.captureState = "capturing";

      // Park focus outside the controls before making them inert. If the user
      // leaves during the shutter animation, completion must not take it back.
      this.captureOwnsFocus = this.element.contains(document.activeElement) ||
        event?.currentTarget === this.captureButton;
      if (this.captureOwnsFocus) this.element.focus({ preventScroll: true });

      this.frame.inert = true;
      this.controls.inert = true;

      this.captureMotion.play({
        onReveal: () => {
          this.result.hidden = false;
        },

        onComplete: () => {
          if (!this.active) return;

          this.captureState = "revealed";
          this.onPhotoChange?.(this.preview);
          this.result.inert = false;

          const bounds = this.element.getBoundingClientRect();
          const visible = bounds.top < window.innerHeight && bounds.top + bounds.height > 0;
          if (this.captureOwnsFocus && document.activeElement === this.element && visible) {
            this.result.focus({ preventScroll: true });
          }
          this.captureOwnsFocus = false;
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

    this.clearFocus();

    this.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialX: this.position.x,
      initialY: this.position.y,
      moved: false,
    };

    this.frame.setPointerCapture(event.pointerId);
  }

  confirmFocus() {
    this.clearFocus();

    this.frame.classList.add("is-focus-locked");

    this.focusTimeout = window.setTimeout(() => {
      this.clearFocus();
    }, 500);
  }

  clearFocus() {
    window.clearTimeout(this.focusTimeout);

    this.focusTimeout = null;

    this.frame.classList.remove("is-focus-locked");
  }

  moveDrag(event) {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }

    const availableWidth = this.element.clientWidth - this.frame.offsetWidth;

    const availableHeight = this.element.clientHeight - this.frame.offsetHeight;

    const deltaX = event.clientX - this.drag.startX;
    const deltaY = event.clientY - this.drag.startY;

    this.drag.moved ||= deltaX !== 0 || deltaY !== 0;

    this.setPosition(
      this.drag.initialX + deltaX / Math.max(availableWidth, 1),
      this.drag.initialY + deltaY / Math.max(availableHeight, 1),
    );
  }

  endDrag(event) {
    if (!this.drag || this.drag.pointerId !== event.pointerId) {
      return;
    }

    const moved = this.drag.moved;
    this.stopDrag();
    this.suppressClick = moved;
    this.describePosition();

    if (event.type === "pointerup") {
      this.confirmFocus();
    }
  }

  stopDrag() {
    if (!this.drag) return;

    const pointerId = this.drag.pointerId;

    this.drag = null;

    if (this.frame.hasPointerCapture(pointerId)) {
      this.frame.releasePointerCapture(pointerId);
    }
  }

  placeFrame(event) {
    if (!this.active || this.captureState !== "framing") return;
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if (event.detail === 0) return;
    if (event.target.closest("button, input, label, output, .viewfinder__result")) return;

    const bounds = this.element.getBoundingClientRect();
    this.setPosition(
      (event.clientX - bounds.left - this.frame.offsetWidth / 2) /
        Math.max(bounds.width - this.frame.offsetWidth, 1),
      (event.clientY - bounds.top - this.frame.offsetHeight / 2) /
        Math.max(bounds.height - this.frame.offsetHeight, 1),
    );
    this.confirmFocus();
  }

  describePosition() {
    const x = Math.round(this.position.x * 100);
    const y = Math.round(this.position.y * 100);
    const horizontal = x === 0 ? "borde izquierdo" : x === 100 ? "borde derecho" : `${x} %`;
    const vertical = y === 0 ? "borde superior" : y === 100 ? "borde inferior" : `${y} %`;
    const description = `Posición horizontal: ${horizontal}. Posición vertical: ${vertical}.`;
    if (this.positionStatus.textContent !== description) {
      this.positionStatus.textContent = description;
    }
  }

  describePhoto() {
    if (!this.captureDetails) return;
    const { ratio, zoom, position } = this.captureDetails;
    const treatment = [...this.treatmentButtons].find(
      (button) => button.dataset.treatment === this.treatment,
    ).textContent.trim();
    this.preview.setAttribute("aria-label",
      `Recorte de la fotografía original: ${this.image.alt} ` +
      "Los elementos de la escena original pueden quedar fuera del encuadre. " +
      `Formato ${ratio}. Posición horizontal ${Math.round(position.x * 100)} %, ` +
      `vertical ${Math.round(position.y * 100)} % dentro del recorrido disponible. ` +
      `Acercamiento ${zoom.toFixed(1)} aumentos. Tratamiento: ${treatment}.`,
    );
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

    this.describePhoto();
    this.onPhotoChange?.(this.preview);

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
    this.zoomInput.setAttribute("aria-valuetext", `${this.zoom.toFixed(1)} aumentos`);

    // Do not mutate the live description for every pointermove.
    if (!this.drag) this.describePosition();
  }

  setActive(active, { restoreFocus = true, resetCapture = true } = {}) {
    if (this.active === active) return;

    this.active = active;

    if (!active && restoreFocus && this.element.contains(document.activeElement)) {
      // Leaving the visor can be caused by pointer scrolling. Keep focus safe
      // without revealing the keyboard-only entry link again.
      this.focusReturn.focus({ preventScroll: true });
    }

    this.element.inert = !active;

    this.element.classList.toggle("is-active", active);

    if (!active) {
      this.stopDrag();
      this.clearFocus();
      if (resetCapture) this.resetCapture();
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

    this.frame.inert = false;
    this.controls.inert = false;

    if (this.active && (this.result.contains(document.activeElement) ||
      (this.captureOwnsFocus && document.activeElement === this.element))) {
      this.frame.focus({ preventScroll: true });
    }

    this.result.hidden = true;
    this.result.inert = true;
    this.captureOwnsFocus = false;
    this.captureDetails = null;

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
    this.controller.abort();
    this.setActive(false, { restoreFocus: false });
    this.resetCapture();
    this.stopDrag();
    this.clearFocus();
  }
}
