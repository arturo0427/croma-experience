import { gsap } from "../motion/gsap.js";

export default class LoadingScreen {
  constructor() {
    this.element = document.querySelector(".loading-screen");
    this.status = this.element.querySelector(".loading-screen__status");
    this.content = this.element.querySelector(".loading-screen__content");
    this.brand = this.element.querySelector(".loading-screen__brand");
    this.footer = this.element.querySelector(".loading-screen__footer");
    this.blade = this.element.querySelector("#aperture-blade");
    this.percentage = this.element.querySelector(".loading-screen__percentage");

    this.totalSteps = 4;
    this.completedSteps = new Set();

    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    this.state = "loading";

    this.main = document.querySelector("main");
    this.header = document.querySelector(".site-header");

    this.main.inert = true;
    this.header.inert = true;

    this.setLoadingAnimation();
  }

  async prepare() {
    const image = document.querySelector(".discovery__image");

    await Promise.all([
      document.fonts.ready.then(() => {
        this.markReady("fonts");
      }),

      image.decode().then(() => {
        this.markReady("image");
      }),
    ]);

    return true;
  }

  setLoadingAnimation() {
    if (this.reducedMotion) return;

    this.apertureIdle = gsap.to(this.blade, {
      attr: {
        d: "M100 24 A76 76 0 0 1 165.82 62 L138 100 L119 67.09 Z",
      },
      duration: 1.2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  }

  complete(onComplete) {
    if (this.state !== "loading") return;

    this.state = "revealing";

    this.apertureIdle?.kill();

    const finish = () => {
      this.state = "ready";

      this.unlock();

      onComplete?.();
    };

    if (this.reducedMotion) {
      finish();
      return;
    }

    this.intro = gsap.timeline({
      onComplete: finish,
    });

    this.intro
      .to(
        this.blade,
        {
          attr: {
            d: "M100 24 A76 76 0 0 1 165.82 62 L159.82 72.11 L105.75 34.25 Z",
          },
          duration: 0.65,
          ease: "power2.inOut",
        },
        0,
      )
      .to(
        [this.brand, this.footer, this.status, this.percentage],
        {
          autoAlpha: 0,
          duration: 0.5,
          ease: "power2.inOut",
        },
        0,
      )
      .to(
        this.content,
        {
          scale: 1.15,
          autoAlpha: 0,
          duration: 0.5,
          ease: "power2.out",
        },
        0.45,
      )
      .to(
        this.element,
        {
          "--loading-opening": "105%",
          duration: 1.4,
          ease: "power3.inOut",
        },
        0.5,
      );
  }

  showError() {
    if (this.state !== "loading") return;

    this.state = "error";

    this.apertureIdle?.kill();

    this.status.textContent = "No se pudo preparar CROMA. Recarga la página.";
  }

  markReady(step) {
    if (this.state !== "loading") return;

    this.completedSteps.add(step);

    const progress = Math.round(
      (this.completedSteps.size / this.totalSteps) * 100,
    );

    this.element.style.setProperty("--loading-progress", progress);

    this.percentage.textContent = `${String(progress).padStart(2, "0")}%`;
  }

  unlock() {
    document.documentElement.classList.remove("is-loading");

    this.main.inert = false;
    this.header.inert = false;
  }

  destroy() {
    this.state = "destroyed";

    this.apertureIdle?.kill();
    this.intro?.revert();

    this.unlock();
  }
}
