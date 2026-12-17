import { gsap } from "./gsap.js";

export default class ClosingMotion {
  constructor({ element }) {
    this.element = element;

    this.setElements();
    this.setMotion();
  }

  setElements() {
    this.lines = this.element.querySelectorAll(".closing__line-text");

    this.photograph = this.element.querySelector(".closing__photograph");

    this.description = this.element.querySelector(".closing__description");
  }

  setMotion() {
    this.matchMedia = gsap.matchMedia();

    this.matchMedia.add("(prefers-reduced-motion: no-preference)", () => {
      this.setTimeline();
    });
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
          clipPath: "inset(100% 0% 0% 0%)",
          y: 50,
        },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          y: 0,
          duration: 1.2,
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

  destroy() {
    this.matchMedia.revert();
  }
}
