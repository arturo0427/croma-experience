import * as THREE from "three";
import Camera from "./Camera.js";
import Renderer from "./Renderer.js";
import Sizes from "./Utils/Sizes.js";
import Time from "./Utils/Time.js";
import Resources from "./Utils/Resources.js";
import World from "./World/World.js";
import sources from "./sources.js";
import Debug from "./Utils/Debug.js";
import HeroMotion from "../motion/HeroMotion.js";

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
  }

  handleResize() {
    this.camera.resize();
    this.renderer.resize();
  }

  handleUpdate() {
    this.camera.update();
    this.world.update();
    this.renderer.update();
  }

  handleWorldReady() {
    this.heroMotion = new HeroMotion({
      product: this.world.product,
      camera: this.camera,
      debug: this.debug,
    });
  }

  destroy() {
    this.sizes.off("resize", this.handleResize);

    this.time.off("tick", this.handleUpdate);

    this.world.off("ready", this.handleWorldReady);

    this.heroMotion?.destroy();

    this.world.destroy();
    this.resources.destroy();

    this.camera.destroy();
    this.renderer.destroy();
    this.debug.destroy();

    this.sizes.destroy();
    this.time.destroy();
  }
}
