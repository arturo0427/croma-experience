import { gsap, ScrollTrigger } from "./gsap.js";

export default class HeroMotion {
  constructor({ product, camera, debug }) {
    this.product = product;
    this.camera = camera;
    this.debug = debug;

    this.setElements();
    this.setTimeline();
  }

  setElements() {
    this.hero = document.querySelector(".hero");
    this.wordBack = document.querySelector(".hero__word--back");
    this.wordFront = document.querySelector(".hero__word--front");
    this.statement = document.querySelector(".hero__statement");
    this.scrollIndicator = document.querySelector(".hero__scroll");
    this.reveal = document.querySelector(".hero__reveal");
  }

  setTimeline() {
    this.timeline = gsap.timeline({
      defaults: {
        ease: "none",
      },

      scrollTrigger: {
        trigger: this.hero,
        start: "top top",
        end: () => `+=${window.innerHeight * 1.6}`,
        scrub: 0.8,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        markers: this.debug.active,
      },
    });

    this.timeline.addLabel("heroStart", 0);
    this.timeline
      .to(
        this.wordBack,
        {
          xPercent: -70,
          opacity: 0,
        },
        "heroStart",
      )
      .to(
        this.wordFront,
        {
          xPercent: 55,
          opacity: 0,
        },
        "heroStart",
      )
      .to(
        [this.statement, this.scrollIndicator],
        {
          opacity: 0,
          y: 20,
        },
        "heroStart",
      )
      .to(
        this.product.group.position,
        {
          x: 0.1,
          y: 0.05,
        },
        "heroStart",
      )
      .to(
        this.product.group.rotation,
        {
          x: 0.3,
          y: -0.15,
          z: 0,
        },
        "heroStart",
      )
      .to(
        this.product.group.scale,
        {
          x: 1.4,
          y: 1.4,
          z: 1.4,
        },
        "heroStart",
      )
      .to(
        this.camera.instance.position,
        {
          z: 4.6,
        },
        "heroStart",
      )
      .fromTo(
        this.reveal,
        {
          opacity: 0,
          yPercent: 25,
        },
        {
          opacity: 1,
          yPercent: 0,
        },
        0.55,
      );

    ScrollTrigger.refresh();
  }

  destroy() {
    this.timeline?.scrollTrigger?.kill();
    this.timeline?.kill();
  }
}
