import { gsap } from "./gsap.js";

export default class CaptureMotion {
  constructor({ element }) {
    this.curtain = element.querySelector(".viewfinder__curtain");

    this.top = element.querySelector(".viewfinder__curtain-top");

    this.bottom = element.querySelector(".viewfinder__curtain-bottom");

    this.print = element.querySelector(".viewfinder__print");
  }

  play({ onReveal, onComplete }) {
    this.reset();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      onReveal();
      onComplete();
      return;
    }

    this.timeline = gsap.timeline({
      onComplete,
    });

    this.timeline
      .set(this.curtain, { autoAlpha: 1 }, 0)
      .fromTo(
        this.top,
        { yPercent: -100 },
        {
          yPercent: 0,
          duration: 0.28,
          ease: "power3.in",
          immediateRender: false,
        },
        0,
      )
      .fromTo(
        this.bottom,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.28,
          ease: "power3.in",
          immediateRender: false,
        },
        0,
      )
      .call(onReveal, [], 0.28)
      .to(
        this.top,
        {
          yPercent: -100,
          duration: 0.45,
          ease: "power3.inOut",
        },
        0.38,
      )
      .to(
        this.bottom,
        {
          yPercent: 100,
          duration: 0.45,
          ease: "power3.inOut",
        },
        0.38,
      )
      .fromTo(
        this.print,
        {
          scale: 0.92,
          y: 35,
          opacity: 0,
        },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          immediateRender: false,
        },
        0.38,
      )
      .set(this.curtain, { autoAlpha: 0 }, 0.83);
  }

  reset() {
    this.timeline?.revert();
    this.timeline = null;
  }

  finish() {
    this.timeline?.progress(1);
  }
}
