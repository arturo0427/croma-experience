export default class IntroMotion {
  constructor() {
    this.setElements();
  }

  setElements() {
    this.canvas = document.querySelector(".webgl");
    this.header = document.querySelector(".site-header");

    this.wordBack = document.querySelector(".hero__word--back");

    this.wordFront = document.querySelector(".hero__word--front");

    this.statement = document.querySelector(".hero__statement");

    this.scrollIndicator = document.querySelector(".hero__scroll");
  }

  addToTimeline(timeline) {
    timeline
      .fromTo(
        this.canvas,
        {
          scale: 0.85,
          opacity: 0,
        },
        {
          scale: 1,
          opacity: 1,
          duration: 1.6,
          ease: "power3.out",
        },
        0.5,
      )
      .fromTo(
        this.wordBack,
        {
          clipPath: "inset(125% -10% -25% -10%)",
        },
        {
          clipPath: "inset(-25% -10% -25% -10%)",
          duration: 1.1,
          ease: "power4.out",
        },
        0.8,
      )
      .fromTo(
        this.wordFront,
        {
          clipPath: "inset(125% -10% -25% -10%)",
        },
        {
          clipPath: "inset(-25% -10% -25% -10%)",
          duration: 1.1,
          ease: "power4.out",
        },
        1,
      )
      .fromTo(
        [this.header, this.statement, this.scrollIndicator],
        {
          clipPath: "inset(100% 0% 0% 0%)",
        },
        {
          clipPath: "inset(-25% -5% -25% -5%)",
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
        },
        1.5,
      )
      .set(this.canvas, {
        clearProps: "transform,opacity",
      })
      .set(
        [
          this.wordBack,
          this.wordFront,
          this.header,
          this.statement,
          this.scrollIndicator,
        ],
        {
          clearProps: "clipPath",
        },
      );
  }
}
