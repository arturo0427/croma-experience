import * as THREE from "three";

export default class Product {
  constructor({ scene, resources, debug }) {
    this.scene = scene;
    this.resources = resources;
    this.debug = debug;

    this.resource = this.resources.items.cameraModel;

    this.setModel();
    this.setDebug();
  }

  setModel() {
    this.group = new THREE.Group();

    this.model = this.resource.scene;

    this.group.add(this.model);

    this.normalizeModel();

    this.setLensAnchor();

    this.group.position.set(-0.2, 0.36, 0);

    this.group.rotation.set(0.52, -0.7, 0);

    this.group.scale.setScalar(1.62);

    this.scene.add(this.group);
  }

  setLensAnchor() {
    const lens = this.model.getObjectByName("camera_body_lens_0");

    if (!lens?.geometry) {
      console.warn("Lens mesh not found");
      return;
    }

    lens.geometry.computeBoundingBox();

    this.lensAnchor = new THREE.Object3D();

    lens.geometry.boundingBox.getCenter(this.lensAnchor.position);

    lens.add(this.lensAnchor);

    this.lensRadius = 0.19;
  }

  setDebug() {
    if (!this.debug.active) return;

    const folder = this.debug.ui.addFolder("Product");

    folder.add(this.group.position, "x", -3, 3, 0.01);

    folder.add(this.group.position, "y", -3, 3, 0.01);

    folder.add(this.group.position, "z", -3, 3, 0.01);

    folder.add(this.group.rotation, "x", -Math.PI, Math.PI, 0.01);

    folder.add(this.group.rotation, "y", -Math.PI, Math.PI, 0.01);

    folder.add(this.group.rotation, "z", -Math.PI, Math.PI, 0.01);

    const debugObject = {
      scale: 1,
    };

    folder.add(debugObject, "scale", 0.5, 2.5, 0.01).onChange((value) => {
      this.group.scale.setScalar(value);
    });
  }

  normalizeModel() {
    const box = new THREE.Box3().setFromObject(this.model);

    const size = new THREE.Vector3();

    box.getSize(size);

    const maxDimension = Math.max(size.x, size.y, size.z);

    const targetSize = 2.5;

    const scale = targetSize / maxDimension;

    this.model.scale.multiplyScalar(scale);

    this.model.updateMatrixWorld(true);

    const normalizedBox = new THREE.Box3().setFromObject(this.model);

    const center = new THREE.Vector3();

    normalizedBox.getCenter(center);

    this.model.position.x -= center.x;
    this.model.position.y -= center.y;
    this.model.position.z -= center.z;

    this.model.updateMatrixWorld(true);
  }

  destroy() {
    this.group?.removeFromParent();
    this.lensAnchor?.removeFromParent();
    this.group?.clear();

    // Resources owns and disposes the GLTF; Product only borrows it.
    this.resource = null;
    this.resources = null;
    this.model = null;
    this.lensAnchor = null;
    this.group = null;
  }
}
