export function capturePhoto({ image, frame, canvas }) {
  const imageWidth = image.naturalWidth;
  const imageHeight = image.naturalHeight;

  if (!imageWidth || !imageHeight) {
    throw new Error("Image is not ready");
  }

  const imageRect = image.getBoundingClientRect();
  const frameRect = frame.getBoundingClientRect();

  // 01. Calculate object-fit: cover
  const scale = Math.max(
    imageRect.width / imageWidth,
    imageRect.height / imageHeight,
  );

  const renderedWidth = imageWidth * scale;
  const renderedHeight = imageHeight * scale;

  // 02. Calculate the cropped area
  const offsetX = (renderedWidth - imageRect.width) / 2;

  const offsetY = (renderedHeight - imageRect.height) / 2;

  // 03. Convert screen coordinates to image coordinates
  const sx = (frameRect.left - imageRect.left + offsetX) / scale;

  const sy = (frameRect.top - imageRect.top + offsetY) / scale;

  const sw = frameRect.width / scale;
  const sh = frameRect.height / scale;

  // 04. Prepare the output canvas
  canvas.width = Math.max(1, Math.round(sw));
  canvas.height = Math.max(1, Math.round(sh));

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas 2D is not available");
  }

  // 05. Draw the selected region
  context.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
}
