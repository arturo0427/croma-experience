import * as THREE from "three";
import Camera from "./Camera.js";
import Renderer from "./Renderer.js";
import Sizes from "./Utils/Sizes.js";
import Time from "./Utils/Time.js";
import Resources from "./Utils/Resources.js";
import World from "./World/World.js";
import sources from "./sources.js";
import Debug from "./Utils/Debug.js";
import ExperienceMotion from "../motion/ExperienceMotion.js";
import LoadingScreen from "../ui/LoadingScreen.js";
import { ScrollTrigger } from "../motion/gsap.js";
import IntroMotion from "../motion/IntroMotion.js";
import PerformanceMonitor from "./Utils/PerformanceMonitor.js";

export default class Experience {
  constructor({ canvas }) {
    this.canvas = canvas;

    // Utils
    this.sizes = new Sizes();
    this.time = new Time();
    this.debug = new Debug();

    // Three.js
    this.scene = new THREE.Scene();

    this.camera = new Camera({
      sizes: this.sizes,
      scene: this.scene,
      debug: this.debug,
    });

    this.renderer = new Renderer({
      canvas: this.canvas,
      sizes: this.sizes,
      scene: this.scene,
      camera: this.camera,
      debug: this.debug,
    });

    if (this.debug.active) {
      this.performanceMonitor = new PerformanceMonitor(this.renderer.instance);
    }

    this.resources = new Resources(sources);

    this.world = new World({
      scene: this.scene,
      resources: this.resources,
      renderer: this.renderer,
      debug: this.debug,
    });

    this.handleWorldReady = this.handleWorldReady.bind(this);

    this.world.on("ready", this.handleWorldReady);

    // Events
    this.handleResize = this.handleResize.bind(this);

    this.handleUpdate = this.handleUpdate.bind(this);

    this.sizes.on("resize", this.handleResize);

    this.time.on("tick", this.handleUpdate);

    this.loadingScreen = new LoadingScreen();

    this.loadingPreparation = this.loadingScreen.prepare().catch((error) => {
      console.error("Resource preparation failed:", error);

      this.loadingScreen.showError();

      return false;
    });

    this.handleResourcesError = this.handleResourcesError.bind(this);

    this.handleResourcesProgress = this.handleResourcesProgress.bind(this);

    this.resources.on("progress", this.handleResourcesProgress);

    this.resources.on("error", this.handleResourcesError);

    this.resources.startLoading();
  }

  handleResourcesProgress(progress) {
    this.loadingScreen.setStepProgress("model", progress);
  }

  handleResize() {
    this.camera.resize();
    this.renderer.resize();
  }

  handleUpdate() {
    this.camera.update();
    this.world.update();

    this.motion?.update();

    this.renderer.update();
    this.performanceMonitor?.update();
  }

  async handleWorldReady() {
    try {
      if (this.loadingScreen.state !== "loading") return;

      this.loadingScreen.markReady("model");

      const prepared = await this.loadingPreparation;

      if (!prepared) return;

      if (this.loadingScreen.state !== "loading") return;

      this.motion = new ExperienceMotion({
        product: this.world.product,
        camera: this.camera,
        debug: this.debug,
      });

      this.renderer.update();

      this.loadingScreen.markReady("scene");

      const introMotion = new IntroMotion();

      this.loadingScreen.complete(
        () => {
          ScrollTrigger.refresh();
        },
        (timeline) => {
          introMotion.addToTimeline(timeline);
        },
      );
    } catch (error) {
      console.error("Experience initialization failed:", error);

      this.loadingScreen.showError();
    }
  }

  handleResourcesError() {
    this.loadingScreen.showError();
  }

  destroy() {
    this.sizes.off("resize", this.handleResize);

    this.time.off("tick", this.handleUpdate);

    this.world.off("ready", this.handleWorldReady);

    this.resources.off("error", this.handleResourcesError);

    this.resources.off("progress", this.handleResourcesProgress);

    this.loadingScreen?.destroy();

    this.motion?.destroy();

    this.world.destroy();
    this.resources.destroy();
    this.performanceMonitor?.destroy();

    this.camera.destroy();
    this.renderer.destroy();
    this.debug.destroy();

    this.sizes.destroy();
    this.time.destroy();
  }
}
