import EventEmitter from "../Utils/EventEmitter.js";
import Environment from "./Environment.js";
import Product from "./Product.js";

export default class World extends EventEmitter {
  constructor({ scene, resources, renderer, debug }) {
    super();

    this.scene = scene;
    this.resources = resources;
    this.renderer = renderer;
    this.debug = debug;

    this.handleReady = this.handleReady.bind(this);

    this.resources.on("ready", this.handleReady);

    this.resources.on("error", (errors) => {
      console.error("World resources failed:", errors);
    });
  }

  handleReady() {
    this.environment = new Environment({
      scene: this.scene,
      renderer: this.renderer,
    });

    this.product = new Product({
      scene: this.scene,
      resources: this.resources,
      debug: this.debug,
    });

    this.trigger("ready");
  }

  update() {
    this.product?.update();
  }

  destroy() {
    this.resources.off("ready", this.handleReady);

    this.product?.destroy();
    this.environment?.destroy();

    super.destroy();
  }
}
