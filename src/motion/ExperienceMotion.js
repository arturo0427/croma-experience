import { gsap, ScrollTrigger } from "./gsap.js";

import HeroMotion from "./HeroMotion.js";
import FocusMotion from "./FocusMotion.js";
import DiscoveryMotion from "./DiscoveryMotion.js";
import ViewfinderInteraction from "../interactions/ViewFinderInteractions.js";
import ClosingMotion from "./ClosingMotion.js";

export default class ExperienceMotion {
  constructor({ product, camera, debug }) {
    this.product = product;
    this.camera = camera;
    this.debug = debug;

    this.stage = document.querySelector(".experience-stage");

    this.context = gsap.context(() => {
      this.setTimeline();
    }, this.stage);

    this.closingMotion = new ClosingMotion({
      element: document.querySelector(".closing"),
    });

    ScrollTrigger.refresh();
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
      camera: this.camera,
    });

    this.viewfinder = new ViewfinderInteraction({
      stage: this.stage,
    });
  }

  update() {
    this.focusMotion?.update();

    const interactiveTime = this.timeline.labels.viewfinderInteractive;

    const isViewfinderActive = this.timeline.time() >= interactiveTime;

    this.viewfinder?.setActive(isViewfinderActive);
  }

  destroy() {
    this.context?.revert();

    this.stage.style.removeProperty("--iris-x");
    this.stage.style.removeProperty("--iris-y");
    this.stage.style.removeProperty("--lens-radius");

    this.closingMotion?.destroy();
    this.viewfinder?.destroy();
  }
}
