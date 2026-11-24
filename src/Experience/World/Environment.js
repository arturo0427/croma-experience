import * as THREE from "three";

import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export default class Environment {
  constructor({ scene, renderer }) {
    this.scene = scene;
    this.renderer = renderer;

    this.setEnvironmentMap();
    this.setLights();
  }

  setEnvironmentMap() {
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer.instance);

    const roomEnvironment = new RoomEnvironment();

    this.environmentMap = pmremGenerator.fromScene(roomEnvironment).texture;

    this.scene.environment = this.environmentMap;

    this.scene.environmentIntensity = 0.8;

    roomEnvironment.dispose();
    pmremGenerator.dispose();
  }

  setLights() {
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 2);

    this.directionalLight.position.set(3, 4, 5);

    this.scene.add(this.directionalLight);
  }

  destroy() {
    this.scene.remove(this.directionalLight);

    this.environmentMap.dispose();
  }
}
