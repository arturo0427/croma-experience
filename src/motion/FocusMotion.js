import * as THREE from "three";
import { projectToScreen } from "../Experience/Utils/projectToScreen.js";
import { getPortraitFactor } from "../Experience/Utils/getPortraitFactor.js";

export default class FocusMotion {
  constructor({ timeline, stage, product, camera }) {
    this.timeline = timeline;
    this.stage = stage;
    this.product = product;
    this.camera = camera;

    this.screenPosition = new THREE.Vector3();

    this.edgePosition = new THREE.Vector3();
    this.cameraRight = new THREE.Vector3();
    this.productScale = new THREE.Vector3();

    this.setElements();
    this.setTimeline();
  }

  setElements() {
    this.reveal = this.stage.querySelector(".hero__reveal");
    this.color = this.stage.querySelector(".experience-stage__color");
    this.light = this.stage.querySelector(".experience-stage__light");
    this.focus = this.stage.querySelector(".focus");
    this.heading = this.stage.querySelector(".focus__heading");
    this.header = document.querySelector(".site-header");
  }

  setTimeline() {
    this.timeline
      .to(
        this.reveal,
        {
          autoAlpha: 0,
          yPercent: -40,
          duration: 0.4,
        },
        "focusStart",
      )
      .to(
        this.color,
        {
          "--iris-radius": "150%",
          duration: 1,
          ease: "power2.inOut",
        },
        "focusStart+=0.2",
      )
      .fromTo(
        this.light,
        {
          xPercent: -35,
          yPercent: 8,
        },
        {
          xPercent: 20,
          yPercent: -5,
          duration: 0.7,
          ease: "power1.inOut",
        },
        "focusStart+=0.6",
      )
      .to(
        this.product.group.position,
        {
          x: () => 0.35 - 0.5 * getPortraitFactor(this.stage),

          y: () => 0.15 - 0.3 * getPortraitFactor(this.stage),

          z: () => -0.8 * getPortraitFactor(this.stage),

          duration: 1.2,
        },
        "focusStart",
      )
      .to(
        this.product.group.rotation,
        {
          x: 0.15,
          y: -0.3,
          z: 0,
          duration: 1.2,
        },
        "focusStart",
      )
      .to(
        this.camera.instance.position,
        {
          y: 0,
          z: 3.6,
          duration: 1.2,
        },
        "focusStart",
      )
      .to(
        this.header,
        {
          color: "#f1eee7",
          duration: 0.3,
        },
        "focusStart+=0.8",
      )
      .to(
        this.focus,
        {
          autoAlpha: 1,
          duration: 0.4,
        },
        "focusStart+=0.8",
      )
      .fromTo(
        this.heading,
        {
          y: 60,
        },
        {
          y: 0,
          duration: 0.5,
          ease: "power2.out",
        },
        "focusStart+=0.8",
      );
  }

  getProjectedRadius() {
    const camera = this.camera.instance;

    this.product.group.getWorldScale(this.productScale);

    const radius = this.product.lensRadius * this.productScale.x;

    this.cameraRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize();

    this.product.lensAnchor.getWorldPosition(this.edgePosition);

    this.edgePosition.addScaledVector(this.cameraRight, radius);

    this.edgePosition.project(camera);

    const edgeX = (this.edgePosition.x + 1) * 50;

    return (
      (Math.abs(edgeX - this.screenPosition.x) * this.stage.clientWidth) / 100
    );
  }

  update() {
    if (!this.product.lensAnchor) return;

    const position = projectToScreen(
      this.product.lensAnchor,
      this.camera.instance,
      this.screenPosition,
    );

    const radius = this.getProjectedRadius();

    this.stage.style.setProperty("--iris-x", `${position.x}%`);

    this.stage.style.setProperty("--iris-y", `${position.y}%`);

    this.stage.style.setProperty("--lens-radius", `${radius}px`);
  }
}
