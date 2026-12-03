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
    this.retryButton = this.element.querySelector(".loading-screen__retry");

    this.handleRetry = this.handleRetry.bind(this);

    this.retryButton.addEventListener("click", this.handleRetry);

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

    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    this.state = "loading";

    this.main = document.querySelector("main");
    this.header = document.querySelector(".site-header");

    this.main.inert = true;
    this.header.inert = true;

    this.loadingTimeout = window.setTimeout(() => {
      this.showError();
    }, 60000);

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

      this.unlock();

      onComplete?.();
    };

    window.clearTimeout(this.loadingTimeout);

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

  showError() {
    if (this.state !== "loading") return;

    this.state = "error";

    window.clearTimeout(this.loadingTimeout);

    this.apertureIdle?.kill();
    this.progressTween?.kill();

    this.element.classList.add("is-error");

    this.status.textContent =
      "Algo quedó fuera de foco. No pudimos preparar la experiencia.";

    this.retryButton.hidden = false;
    this.retryButton.focus();
  }

  markReady(step) {
    this.setStepProgress(step, 1);
  }

  handleRetry() {
    window.location.reload();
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
    document.documentElement.classList.remove("is-loading");

    this.main.inert = false;
    this.header.inert = false;
  }

  destroy() {
    this.state = "destroyed";

    window.clearTimeout(this.loadingTimeout);
    this.apertureIdle?.kill();
    this.progressTween?.kill();
    this.intro?.revert();

    this.retryButton.removeEventListener("click", this.handleRetry);

    this.unlock();
  }
}
