import * as THREE from "three";

export default class DiscoveryMotion {
  constructor({ timeline, stage, product, camera }) {
    this.timeline = timeline;
    this.stage = stage;
    this.product = product;
    this.camera = camera;

    this.lensPosition = new THREE.Vector3();

    this.setElements();
    this.setTimeline();
  }

  setElements() {
    this.focus = this.stage.querySelector(".focus");
    this.discovery = this.stage.querySelector(".discovery");
    this.image = this.stage.querySelector(".discovery__image");
    this.title = this.stage.querySelector(".discovery__title");
  }

  setTimeline() {
    this.timeline
      // 01. Desaparece el contenido anterior
      .to(
        this.focus,
        {
          autoAlpha: 0,
          duration: 0.4,
        },
        "discoveryStart+=0.75",
      )

      // 02. Nos alineamos con el lente
      .to(
        this.product.group.rotation,
        {
          x: 0,
          y: -0.19,
          z: 0,
          duration: 1.5,
          ease: "power2.inOut",
        },
        "discoveryStart",
      )
      .to(
        this.product.group.position,
        {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.5,
          ease: "power2.inOut",
        },
        "discoveryStart",
      )

      // 04. Preparamos la fotografía
      .set(
        this.discovery,
        {
          autoAlpha: 1,
        },
        "discoveryStart+=1.35",
      )

      // 05. Entramos en la fotografía
      .to(
        this.discovery,
        {
          "--discovery-fill": 1,
          duration: 0.5,
          ease: "power1.inOut",
        },
        "discoveryStart+=1.5",
      )
      .to(
        this.discovery,
        {
          "--discovery-expand": "180%",
          duration: 0.9,
          ease: "power2.inOut",
        },
        "discoveryStart+=2",
      )

      // 06. Profundidad de la fotografía
      .to(
        this.image,
        {
          scale: 1,
          duration: 1.3,
          ease: "power2.out",
        },
        "discoveryStart+=1.35",
      )

      // 07. Aparece el nuevo mensaje
      .fromTo(
        this.title,
        {
          autoAlpha: 0,
          y: 60,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
        },
        "discoveryStart+=2.75",
      );
  }

  getLensPosition() {
    return this.product.lensAnchor.getWorldPosition(this.lensPosition);
  }
}
