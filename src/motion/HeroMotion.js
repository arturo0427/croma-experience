export default class HeroMotion {
  constructor({ timeline, stage, product, camera }) {
    this.timeline = timeline;
    this.stage = stage;
    this.product = product;
    this.camera = camera;

    this.setElements();
    this.setTimeline();
  }

  setElements() {
    this.wordBack = this.stage.querySelector(".hero__word--back");
    this.wordFront = this.stage.querySelector(".hero__word--front");
    this.statement = this.stage.querySelector(".hero__statement");
    this.scrollIndicator = this.stage.querySelector(".hero__scroll");
    this.reveal = this.stage.querySelector(".hero__reveal");
  }

  setTimeline() {
    this.timeline
      .to(
        this.wordBack,
        {
          xPercent: -70,
          autoAlpha: 0,
          duration: 0.6,
        },
        0,
      )
      .to(
        this.wordFront,
        {
          xPercent: 55,
          autoAlpha: 0,
          duration: 0.6,
        },
        0,
      )
      .to(
        [this.statement, this.scrollIndicator],
        {
          autoAlpha: 0,
          y: 20,
          duration: 0.4,
        },
        0,
      )
      .to(
        this.product.group.position,
        {
          x: 0.1,
          y: 0.25,
          duration: 1,
        },
        0,
      )
      .to(
        this.product.group.rotation,
        {
          x: 0,
          y: 0.65,
          z: 0,
          duration: 1,
        },
        0,
      )
      .to(
        this.product.group.scale,
        {
          x: 1.3,
          y: 1.3,
          z: 1.3,
          duration: 1,
        },
        0,
      )
      .to(
        this.camera.instance.position,
        {
          y: 0.3,
          z: 4.6,
          duration: 1,
        },
        0,
      )
      .fromTo(
        this.reveal,
        {
          autoAlpha: 0,
          yPercent: 40,
        },
        {
          autoAlpha: 1,
          yPercent: 0,
          duration: 0.5,
          ease: "power2.out",
        },
        0.6,
      );
  }
}
