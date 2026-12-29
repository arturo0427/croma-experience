import { gsap } from "./gsap.js";
import PhotoTilt from "../interactions/PhotoTilt.js";

export default class ClosingMotion {
  constructor({ element }) {
    this.element = element;
    this.timeline = null;
    this.photoTilt = null;

    this.setElements();

    try {
      this.setMotion();
    } catch (error) {
      this.destroy();
      throw error;
    }
  }

  setElements() {
    this.lines = this.element.querySelectorAll(".closing__line-text");

    this.photograph = this.element.querySelector(".closing__photograph");

    this.description = this.element.querySelector(".closing__description");

    this.photoCanvas = this.element.querySelector(".closing__capture");
  }

  setMotion() {
    this.matchMedia = gsap.matchMedia();

    // Scroll animations

    this.matchMedia.add("(prefers-reduced-motion: no-preference)", () => {
      this.setTimeline();

      return () => {
        // matchMedia reverts the timeline and ScrollTrigger before this cleanup.
        this.timeline = null;
      };
    });

    // Desktop pointer interaction

    this.matchMedia.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        this.photoTilt = new PhotoTilt({
          element: this.photograph,
        });

        return () => {
          this.photoTilt.destroy();
          this.photoTilt = null;
        };
      },
    );
  }

  setTimeline() {
    this.timeline = gsap.timeline({
      defaults: {
        ease: "none",
      },

      scrollTrigger: {
        id: "closing",
        trigger: this.element,
        start: "top 55%",
        end: "top 5%",
        scrub: 1,
      },
    });

    this.timeline
      .fromTo(
        this.lines,
        {
          yPercent: 110,
        },
        {
          yPercent: 0,
          stagger: 0.15,
          duration: 1,
        },
        0,
      )
      .fromTo(
        this.photograph,
        {
          autoAlpha: 0,
          y: 100,
          rotation: -8,
          scale: 0.92,
        },
        {
          autoAlpha: 1,
          y: 0,
          rotation: 3,
          scale: 1,
          duration: 1.2,
          ease: "power2.out",
        },
        0.15,
      )
      .fromTo(
        this.description,
        {
          autoAlpha: 0,
          y: 30,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
        },
        0.75,
      );
  }

  setPhoto(source) {
    if (!source?.width || !source.height) return;

    const canvas = this.photoCanvas;

    const context = canvas.getContext("2d");

    if (!context) return;

    const MAX_SIZE = 1000;

    const scale = Math.min(1, MAX_SIZE / Math.max(source.width, source.height));

    canvas.width = Math.max(1, Math.round(source.width * scale));

    canvas.height = Math.max(1, Math.round(source.height * scale));

    context.drawImage(source, 0, 0, canvas.width, canvas.height);

    canvas.setAttribute("aria-label", source.getAttribute("aria-label"));

    canvas.hidden = false;

    this.photograph.classList.add("has-capture");
  }

  destroy() {
    this.matchMedia?.revert();
    this.timeline = null;
    this.photoTilt = null;
  }
}
