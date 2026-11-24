import * as THREE from "three";

export default class Renderer {
  constructor({ canvas, sizes, scene, camera }) {
    this.canvas = canvas;
    this.sizes = sizes;
    this.scene = scene;
    this.camera = camera;

    this.setInstance();
  }

  setInstance() {
    this.instance = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });

    this.instance.setClearColor(0x000000, 0);

    this.instance.setSize(this.sizes.width, this.sizes.height);

    this.instance.setPixelRatio(this.sizes.pixelRatio);

    this.instance.toneMapping = THREE.ACESFilmicToneMapping;

    this.instance.toneMappingExposure = 1;
  }

  resize() {
    this.instance.setSize(this.sizes.width, this.sizes.height);

    this.instance.setPixelRatio(this.sizes.pixelRatio);
  }

  update() {
    this.instance.render(this.scene, this.camera.instance);
  }

  destroy() {
    this.instance.dispose();
  }
}
