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

    this.setMaterials();

    this.group.position.set(-0.2, 0.36, 0);

    this.group.rotation.set(0.52, -0.7, 0);

    this.group.scale.setScalar(1.62);

    this.scene.add(this.group);

    this.inspectModel();
  }

  inspectModel() {
    const box = new THREE.Box3().setFromObject(this.model);

    const size = new THREE.Vector3();

    const center = new THREE.Vector3();

    box.getSize(size);
    box.getCenter(center);

    let meshCount = 0;
    let triangleCount = 0;

    const materials = new Set();

    this.model.traverse((child) => {
      if (!child.isMesh) return;

      meshCount += 1;

      const geometry = child.geometry;

      if (geometry.index) {
        triangleCount += geometry.index.count / 3;
      } else if (geometry.attributes.position) {
        triangleCount += geometry.attributes.position.count / 3;
      }

      const materialList = Array.isArray(child.material)
        ? child.material
        : [child.material];

      materialList.forEach((material) => {
        if (material) {
          materials.add(material.name || material.type);
        }
      });

      console.log({
        mesh: child.name,
        material: child.material?.name,
        type: child.type,
      });
    });

    console.log("Model size:", size);
    console.log("Model center:", center);
    console.log("Meshes:", meshCount);
    console.log("Triangles:", Math.round(triangleCount));
    console.log("Materials:", [...materials]);
  }

  setMaterials() {
    this.materials = {};

    this.model.traverse((child) => {
      if (!child.isMesh) return;

      const material = child.material.clone();

      child.material = material;

      if (material.name === "soft") {
        this.materials.soft = material;
      }

      if (material.name === "material") {
        this.materials.main = material;
      }
    });
  }

  setVariant(name) {
    const variant = this.variants[name];

    if (!variant) return;

    this.materials.main?.color.set(variant.main);

    this.materials.soft?.color.set(variant.soft);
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

  update() {}

  destroy() {
    this.scene.remove(this.group);
  }
}
