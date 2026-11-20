import * as THREE from "three";

export default class Camera {
  constructor({ sizes, scene }) {
    this.sizes = sizes;
    this.scene = scene;

    this.setInstance();
  }

  setInstance() {
    this.instance = new THREE.PerspectiveCamera(
      35,
      this.sizes.width / this.sizes.height,
      0.1,
      100,
    );

    this.instance.position.set(0, 0, 5);

    this.scene.add(this.instance);
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;

    this.instance.updateProjectionMatrix();
  }

  update() {}

  destroy() {}
}
