import * as THREE from "three";
import EventEmitter from "./EventEmitter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export default class Resources extends EventEmitter {
  constructor(sources) {
    super();

    this.sources = sources;

    this.items = {};
    this.errors = {};
    this.destroyed = false;

    this.toLoad = this.sources.length;
    this.completed = 0;

    this.setLoadingManager();

    this.setLoaders();
  }

  setLoadingManager() {
    this.manager = new THREE.LoadingManager();

    this.manager.onProgress = (url, loaded, total) => {
      if (this.destroyed) return;

      const progress = Math.min(loaded / total, 0.99);

      this.trigger("progress", progress);
    };
  }

  setLoaders() {
    this.loaders = {};

    this.loaders.gltfLoader = new GLTFLoader(this.manager);
  }

  startLoading() {
    if (this.destroyed) return;

    this.sources.forEach((source) => {
      if (this.destroyed) return;

      if (source.type === "gltfModel") {
        this.loaders.gltfLoader.load(
          source.path,

          (file) => {
            this.sourceLoaded(source, file);
          },

          undefined,

          (error) => {
            this.sourceFailed(source, error);
          },
        );
      }
    });
  }

  sourceLoaded(source, file) {
    if (this.destroyed) {
      this.disposeModels([file]);
      return;
    }

    this.items[source.name] = file;

    this.completed += 1;

    this.checkComplete();
  }

  sourceFailed(source, error) {
    if (this.destroyed) return;

    console.error(`Failed to load "${source.name}"`, error);

    this.errors[source.name] = error;

    this.completed += 1;

    this.checkComplete();
  }

  checkComplete() {
    if (this.destroyed || this.completed !== this.toLoad) {
      return;
    }

    if (Object.keys(this.errors).length > 0) {
      this.trigger("error", this.errors);

      return;
    }

    this.trigger("ready");
  }

  disposeModels(models) {
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    const bitmaps = new Set();

    for (const model of models) {
      // Include texture clones sharing a GLTF source, but not external maps.
      const ownedTextureSources = model.parser
        ? new Set(
            [...model.parser.associations.keys()]
              .filter((resource) => resource.isTexture)
              .map((texture) => texture.source),
          )
        : null;

      for (const scene of new Set([model.scene, ...(model.scenes ?? [])])) {
        scene?.traverse((object) => {
          if (object.geometry) geometries.add(object.geometry);

          const objectMaterials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          for (const material of objectMaterials) {
            if (!material) continue;
            materials.add(material);

            for (const [name, texture] of Object.entries(material)) {
              if (
                name !== "envMap" &&
                texture?.isTexture &&
                !texture.isRenderTargetTexture &&
                !texture.isExternalTexture &&
                (!ownedTextureSources || ownedTextureSources.has(texture.source))
              ) {
                textures.add(texture);
              }
            }
          }
        });
      }
    }

    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();

    for (const texture of textures) {
      const images = Array.isArray(texture.image)
        ? texture.image
        : [texture.image];

      for (const image of images) {
        if (typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) {
          bitmaps.add(image);
        }
      }

      texture.dispose();
    }

    for (const bitmap of bitmaps) bitmap.close();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    this.manager.onStart = undefined;
    this.manager.onLoad = undefined;
    this.manager.onProgress = undefined;
    this.manager.onError = undefined;

    super.destroy();

    const models = Object.values(this.items);
    this.items = {};
    this.errors = {};
    this.sources = [];
    this.loaders = null;
    this.manager = null;

    this.disposeModels(models);
  }
}
