import * as THREE from "three";
import EventEmitter from "./EventEmitter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export default class Resources extends EventEmitter {
  constructor(sources) {
    super();

    this.sources = sources;

    this.items = {};
    this.errors = {};

    this.toLoad = this.sources.length;
    this.completed = 0;

    this.setLoadingManager();

    this.setLoaders();
  }

  setLoadingManager() {
    this.manager = new THREE.LoadingManager();

    this.manager.onProgress = (url, loaded, total) => {
      const progress = Math.min(loaded / total, 0.99);

      this.trigger("progress", progress);
    };
  }

  setLoaders() {
    this.loaders = {};

    this.loaders.gltfLoader = new GLTFLoader(this.manager);
  }

  startLoading() {
    this.sources.forEach((source) => {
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
    this.items[source.name] = file;

    this.completed += 1;

    this.checkComplete();
  }

  sourceFailed(source, error) {
    console.error(`Failed to load "${source.name}"`, error);

    this.errors[source.name] = error;

    this.completed += 1;

    this.checkComplete();
  }

  checkComplete() {
    if (this.completed !== this.toLoad) {
      return;
    }

    if (Object.keys(this.errors).length > 0) {
      this.trigger("error", this.errors);

      return;
    }

    this.trigger("ready");
  }

  destroy() {
    super.destroy();
  }
}
