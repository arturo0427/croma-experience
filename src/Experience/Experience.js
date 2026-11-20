import * as THREE from "three";

import Camera from "./Camera.js";
import Renderer from "./Renderer.js";

import Sizes from "./Utils/Sizes.js";
import Time from "./Utils/Time.js";

export default class Experience {
  constructor({ canvas }) {
    this.canvas = canvas;

    // Utils
    this.sizes = new Sizes();
    this.time = new Time();

    // Three.js
    this.scene = new THREE.Scene();

    this.scene.background = new THREE.Color("#f3ebdd");

    this.camera = new Camera({
      sizes: this.sizes,
      scene: this.scene,
    });

    this.renderer = new Renderer({
      canvas: this.canvas,
      sizes: this.sizes,
      scene: this.scene,
      camera: this.camera,
    });

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshNormalMaterial();
    const mesh = new THREE.Mesh(geometry, material);
    this.scene.add(mesh);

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
    this.renderer.update();
  }

  destroy() {
    this.sizes.off("resize", this.handleResize);

    this.time.off("tick", this.handleUpdate);

    this.camera.destroy();
    this.renderer.destroy();

    this.sizes.destroy();
    this.time.destroy();
  }
}
