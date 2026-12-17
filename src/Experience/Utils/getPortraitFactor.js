import * as THREE from "three";

export const getPortraitFactor = (element) => {
  const aspect = element.clientWidth / element.clientHeight;

  return THREE.MathUtils.clamp((1 - aspect) / 0.54, 0, 1);
};
