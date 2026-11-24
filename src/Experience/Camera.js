import * as THREE from "three";

export default class Camera {
  constructor({ sizes, scene, debug }) {
    this.sizes = sizes;
    this.scene = scene;
    this.debug = debug;

    this.setInstance();
    this.setDebug();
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

  setDebug() {
    if (!this.debug.active) return;

    const folder = this.debug.ui.addFolder("Camera");

    folder.add(this.instance.position, "x", -5, 5, 0.01);

    folder.add(this.instance.position, "y", -5, 5, 0.01);

    folder.add(this.instance.position, "z", 1, 10, 0.01);

    folder.add(this.instance, "fov", 20, 60, 1).onChange(() => {
      this.instance.updateProjectionMatrix();
    });
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;

    this.instance.updateProjectionMatrix();
  }

  update() {}

  destroy() {}
}
