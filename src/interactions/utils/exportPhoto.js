export const createPhotoExport = (photo) => {
  const MAX_SIZE = 1800;

  const scale = Math.min(1, MAX_SIZE / Math.max(photo.width, photo.height));

  const width = Math.round(photo.width * scale);
  const height = Math.round(photo.height * scale);

  const padding = Math.round(width * 0.05);
  const footerHeight = Math.round(width * 0.15);

  const canvas = document.createElement("canvas");

  canvas.width = width + padding * 2;
  canvas.height = height + padding * 2 + footerHeight;

  const context = canvas.getContext("2d");

  // Background

  context.fillStyle = "#f1eee7";
  context.fillRect(0, 0, canvas.width, canvas.height);

  // Photography

  context.drawImage(photo, padding, padding, width, height);

  // Brand

  const textY = padding + height + footerHeight / 2;

  context.textBaseline = "middle";

  context.fillStyle = "#151515";
  context.font = `700 ${width * 0.045}px Manrope, sans-serif`;

  context.fillText("CROMA", padding, textY);

  // Caption

  context.fillStyle = "#77736c";
  context.font = `500 ${width * 0.026}px Manrope, sans-serif`;

  context.textAlign = "right";

  context.fillText("Estudio de la mirada", canvas.width - padding, textY);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("No se pudo exportar la fotografía."));
        return;
      }

      resolve(blob);
    }, "image/png");
  });
};
