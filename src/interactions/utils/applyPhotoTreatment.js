const treatments = {
  light: {
    saturation: 0.85,
    contrast: 0.94,
    balance: [18, 8, -12],
  },

  shadow: {
    saturation: 0.75,
    contrast: 1.2,
    balance: [-12, 3, 18],
  },

  matter: {
    saturation: 1.35,
    contrast: 1.13,
    balance: [8, 0, -6],
  },
};

export function applyPhotoTreatment({ canvas, original, treatment }) {
  const context = canvas.getContext("2d");

  if (treatment === "original") {
    context.putImageData(original, 0, 0);

    return;
  }

  const settings = treatments[treatment];

  if (!settings) return;

  const result = new ImageData(
    new Uint8ClampedArray(original.data),
    original.width,
    original.height,
  );

  const data = result.data;

  for (let i = 0; i < data.length; i += 4) {
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];

    const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;

    for (let channel = 0; channel < 3; channel++) {
      let value = data[i + channel];

      // Saturation
      value = luminance + (value - luminance) * settings.saturation;

      // Contrast
      value = (value - 128) * settings.contrast + 128;

      // Color balance
      value += settings.balance[channel];

      data[i + channel] = value;
    }
  }

  context.putImageData(result, 0, 0);
}
