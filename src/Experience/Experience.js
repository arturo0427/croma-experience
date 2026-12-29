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
import { gsap, ScrollTrigger } from "../motion/gsap.js";
import IntroMotion from "../motion/IntroMotion.js";
import PerformanceMonitor from "./Utils/PerformanceMonitor.js";

export default class Experience {
  constructor({ canvas }) {
    this.canvas = canvas;
    this.disposed = false;
    this.destroyed = false;

    try {
      this.loadingScreen = new LoadingScreen({
        onError: () => {
          this.dispose();
          ScrollTrigger.disable();
          gsap.ticker.sleep();
        },
      });

      this.initialize();
    } catch (error) {
      if (this.loadingScreen) {
        this.loadingScreen.showError(error);
      } else {
        this.dispose();
        throw error;
      }
    }
  }

  initialize() {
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

    this.loadingPreparation = this.loadingScreen.prepare().catch((error) => {
      this.loadingScreen.showError(error);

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
    try {
      const isSceneVisible = this.motion?.update() ?? true;

      if (isSceneVisible) {
        this.renderer.update();
      }

      this.performanceMonitor?.update();
    } catch (error) {
      if (this.loadingScreen.state === "ready") throw error;

      this.loadingScreen.showError(error);
    }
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
      this.loadingScreen.showError(error);
    }
  }

  handleResourcesError(errors) {
    this.loadingScreen.showError(errors);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;

    for (const component of [
      this.time,
      this.sizes,
      this.motion,
      this.world,
      this.resources,
      this.performanceMonitor,
      this.camera,
      this.renderer,
      this.debug,
    ]) {
      try {
        component?.destroy();
      } catch (error) {
        console.error("Experience cleanup failed:", error);
      }
    }

    this.scene?.clear();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    this.dispose();
    this.loadingScreen?.destroy();
  }
}
