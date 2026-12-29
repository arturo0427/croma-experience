import { gsap } from "../motion/gsap.js";

export default class LoadingScreen {
  constructor({ onError } = {}) {
    this.element = document.querySelector(".loading-screen");
    this.status = this.element.querySelector(".loading-screen__status");
    this.content = this.element.querySelector(".loading-screen__content");
    this.brand = this.element.querySelector(".loading-screen__brand");
    this.footer = this.element.querySelector(".loading-screen__footer");
    this.blade = this.element.querySelector("#aperture-blade");
    this.percentage = this.element.querySelector(".loading-screen__percentage");

    this.onError = onError;

    this.weights = {
      fonts: 10,
      image: 10,
      model: 70,
      scene: 10,
    };

    this.steps = {
      fonts: 0,
      image: 0,
      model: 0,
      scene: 0,
    };

    this.displayProgress = {
      value: 0,
    };

    this.motionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    this.reducedMotion = this.motionQuery.matches;

    this.state = "loading";

    this.handleMotionChange = ({ matches }) => {
      this.reducedMotion = matches;
      if (this.state === "loading") {
        this.apertureIdle?.kill();
        this.progressTween?.kill();
        this.setLoadingAnimation();
      } else if (this.state === "revealing" && matches) {
        this.intro?.progress(1);
      }
    };
    this.motionQuery.addEventListener("change", this.handleMotionChange);

    window.cromaLoading.onError = () => this.handleError();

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

  complete(onComplete, addHeroIntro) {
    if (this.state !== "loading") return;

    this.state = "revealing";

    this.apertureIdle?.kill();

    this.progressTween?.kill();

    const finish = () => {
      this.state = "ready";
      this.motionQuery.removeEventListener("change", this.handleMotionChange);

      this.unlock();

      onComplete?.();
    };

    window.cromaLoading.stopTimeout();

    if (this.reducedMotion) {
      this.displayProgress.value = 100;
      this.renderProgress();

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

    addHeroIntro?.(this.intro);

    this.intro.shiftChildren(0.35);

    this.intro.to(
      this.displayProgress,
      {
        value: 100,
        duration: 0.35,
        ease: "power1.out",
        onUpdate: () => this.renderProgress(),
      },
      0,
    );
  }

  showError(error) {
    window.cromaLoading.showError(error);
  }

  handleError() {
    if (this.state !== "loading" && this.state !== "revealing") return;

    this.state = "error";
    this.motionQuery.removeEventListener("change", this.handleMotionChange);

    try {
      this.apertureIdle?.kill();
      this.progressTween?.kill();
      this.intro?.revert();
    } finally {
      this.onError?.();
    }
  }

  markReady(step) {
    this.setStepProgress(step, 1);
  }

  setStepProgress(step, value) {
    if (this.state !== "loading") return;

    if (!Object.hasOwn(this.steps, step)) return;

    const nextValue = Math.max(this.steps[step], Math.min(value, 1));

    if (nextValue === this.steps[step]) return;

    this.steps[step] = nextValue;

    const progress = Object.keys(this.weights).reduce((total, key) => {
      return total + this.weights[key] * this.steps[key];
    }, 0);

    this.progressTween?.kill();

    if (this.reducedMotion) {
      this.displayProgress.value = progress;
      this.renderProgress();
      return;
    }

    this.progressTween = gsap.to(this.displayProgress, {
      value: progress,
      duration: 0.4,
      ease: "power1.out",
      onUpdate: () => this.renderProgress(),
    });
  }

  renderProgress() {
    const progress = Math.floor(this.displayProgress.value);

    this.element.style.setProperty("--loading-progress", progress);

    this.percentage.textContent = `${String(progress).padStart(2, "0")}%`;
  }

  unlock() {
    window.cromaLoading.unlock();
  }

  destroy() {
    this.state = "destroyed";
    this.motionQuery.removeEventListener("change", this.handleMotionChange);

    try {
      this.apertureIdle?.kill();
      this.progressTween?.kill();
      this.intro?.revert();
    } finally {
      this.unlock();
    }
  }
}
