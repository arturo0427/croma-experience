export function projectToScreen(object, camera, target) {
  camera.updateMatrixWorld(true);

  object.getWorldPosition(target);

  target.project(camera);

  target.x = (target.x + 1) * 50;
  target.y = (1 - target.y) * 50;

  return target;
}
