import { gsap, ScrollTrigger } from "./gsap.js";

import HeroMotion from "./HeroMotion.js";
import FocusMotion from "./FocusMotion.js";
import DiscoveryMotion from "./DiscoveryMotion.js";
import ViewfinderInteraction from "../interactions/ViewfinderInteraction.js";
import ClosingMotion from "./ClosingMotion.js";
import AccessibleNarrative from "../ui/AccessibleNarrative.js";

export default class ExperienceMotion {
  constructor({ product, camera, debug }) {
    this.product = product;
    this.camera = camera;
    this.debug = debug;

    this.stage = document.querySelector(".experience-stage");

    this.controller = new AbortController();
    this.skipLink = document.querySelector(".skip-to-viewfinder");

    try {
      this.narrative = new AccessibleNarrative();

      // Interaction state survives a preference change; only presentation is rebuilt.
      this.viewfinder = new ViewfinderInteraction({
        stage: this.stage,
        onPhotoChange: (photo) => this.closingMotion.setPhoto(photo),
      });
      this.skipLink.addEventListener("click", (event) => {
        event.preventDefault();
        this.openViewfinder();
      }, { signal: this.controller.signal });

      this.matchMedia = gsap.matchMedia();
      this.matchMedia.add({
        reduced: "(prefers-reduced-motion: reduce)",
        standard: "(prefers-reduced-motion: no-preference)",
      }, (context) => {
        const focused = this.viewfinder.element.contains(document.activeElement);
        this.reducedMotion = context.conditions.reduced;
        this.stage.classList.toggle("is-reduced-motion", this.reducedMotion);

        if (this.reducedMotion) {
          this.viewfinder.setActive(true);
        } else {
          this.setTimeline();
        }
        ScrollTrigger.refresh();
        if (focused) this.openViewfinder({ focus: false });
        this.viewfinder.captureMotion.finish();
        if (!focused) this.update({ preserveCapture: true });

        return () => {
          this.timeline = null;
          this.focusMotion = null;
          this.stage.classList.remove("is-reduced-motion");
        };
      });

      // Register the upstream pin before the closing trigger, as in the original
      // sequence. Its spacer must be measured first on every refresh, including
      // when matchMedia rebuilds both timelines after a preference change.
      this.closingMotion = new ClosingMotion({
        element: document.querySelector(".closing"),
      });

      ScrollTrigger.refresh();
    } catch (error) {
      this.destroy();
      throw error;
    }
  }

  setTimeline() {
    this.timeline = gsap.timeline({
      defaults: {
        ease: "none",
      },

      scrollTrigger: {
        trigger: this.stage,
        start: "top top",
        end: () => `+=${window.innerHeight * 8.5}`,
        scrub: 0.8,
        pin: true,
        anticipatePin: 1,
        markers: this.debug.active,
        invalidateOnRefresh: true,
      },
    });

    new HeroMotion({
      timeline: this.timeline,
      stage: this.stage,
      product: this.product,
      camera: this.camera,
    });

    this.timeline.addLabel("focusStart", "+=0.3");

    this.focusMotion = new FocusMotion({
      timeline: this.timeline,
      stage: this.stage,
      product: this.product,
      camera: this.camera,
    });

    this.timeline.addLabel("discoveryStart", "+=0.35");

    this.discoveryMotion = new DiscoveryMotion({
      timeline: this.timeline,
      stage: this.stage,
      product: this.product,
    });
  }

  openViewfinder({ focus = true } = {}) {
    if (this.reducedMotion) {
      this.viewfinder.element.scrollIntoView({ behavior: "instant", block: "start" });
    } else if (this.timeline) {
      ScrollTrigger.refresh();
      const trigger = this.timeline.scrollTrigger;
      const progress = this.timeline.labels.viewfinderReady / this.timeline.duration();
      trigger.scroll(trigger.start + (trigger.end - trigger.start) * progress);
      ScrollTrigger.update();
      // Complete the current scrub interpolation, rather than waiting for a delay.
      trigger.getTween()?.progress(1);
      this.timeline.progress(trigger.progress);
    }

    this.update();
    if (focus && this.viewfinder.active) {
      const target = this.viewfinder.captureState === "revealed"
        ? this.viewfinder.result
        : this.viewfinder.captureState === "framing"
          ? this.viewfinder.frame : this.viewfinder.element;
      target.focus({ preventScroll: true });
    } else if (!focus && this.reducedMotion) {
      document.activeElement.scrollIntoView({ behavior: "instant", block: "nearest" });
    }
  }

  update({ preserveCapture = false } = {}) {
    if (this.reducedMotion) return false;
    if (!this.timeline) return false;
    const time = this.timeline.time();
    const isSceneVisible = time < this.timeline.labels.sceneCovered;

    if (isSceneVisible) {
      this.focusMotion?.update();
    }

    const interactiveTime = this.timeline.labels.viewfinderInteractive;

    const isViewfinderActive = time >= interactiveTime;

    this.viewfinder?.setActive(isViewfinderActive, { resetCapture: !preserveCapture });

    return isSceneVisible;
  }

  destroy() {
    this.controller.abort();
    this.matchMedia?.revert();

    this.stage.style.removeProperty("--iris-x");
    this.stage.style.removeProperty("--iris-y");
    this.stage.style.removeProperty("--lens-radius");

    this.closingMotion?.destroy();
    this.viewfinder?.destroy();
    this.narrative?.destroy();
  }
}
