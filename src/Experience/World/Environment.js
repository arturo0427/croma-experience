import * as THREE from "three";

import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export default class Environment {
  constructor({ scene, renderer }) {
    this.scene = scene;
    this.renderer = renderer;
    this.environmentTarget = null;
    this.destroyed = false;

    this.disposeEnvironmentMap = this.disposeEnvironmentMap.bind(this);
    this.handleContextRestore = this.handleContextRestore.bind(this);

    try {
      this.setEnvironmentMap();
      this.scene.environmentIntensity = 0.8;
      this.setLights();

      // Release the old target before Three.js replaces its context caches.
      this.renderer.canvas.addEventListener(
        "webglcontextlost",
        this.disposeEnvironmentMap,
      );

      // Three.js registers its internal restoration listener first.
      this.renderer.canvas.addEventListener(
        "webglcontextrestored",
        this.handleContextRestore,
      );
    } catch (error) {
      this.destroy();
      throw error;
    }
  }

  setEnvironmentMap() {
    if (this.destroyed) return;

    let pmremGenerator;
    let roomEnvironment;

    try {
      pmremGenerator = new THREE.PMREMGenerator(this.renderer.instance);
      roomEnvironment = new RoomEnvironment();

      const environmentTarget = pmremGenerator.fromScene(roomEnvironment);
      const previousTarget = this.environmentTarget;

      this.environmentTarget = environmentTarget;
      this.scene.environment = environmentTarget.texture;

      previousTarget?.dispose();
    } finally {
      try {
        roomEnvironment?.dispose();
      } finally {
        pmremGenerator?.dispose();
      }
    }
  }

  handleContextRestore() {
    try {
      this.setEnvironmentMap();
    } catch (error) {
      console.error("Environment restoration failed:", error);
    }
  }

  disposeEnvironmentMap() {
    const environmentTarget = this.environmentTarget;
    this.environmentTarget = null;

    if (
      environmentTarget &&
      this.scene.environment === environmentTarget.texture
    ) {
      this.scene.environment = null;
    }

    environmentTarget?.dispose();
  }

  setLights() {
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 2);

    this.directionalLight.position.set(3, 4, 5);

    this.scene.add(this.directionalLight);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    this.renderer.canvas.removeEventListener(
      "webglcontextlost",
      this.disposeEnvironmentMap,
    );

    this.renderer.canvas.removeEventListener(
      "webglcontextrestored",
      this.handleContextRestore,
    );

    this.scene.remove(this.directionalLight);

    this.disposeEnvironmentMap();
  }
}
