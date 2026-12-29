import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";

import Experience from "./Experience/Experience.js";

if (!window.cromaLoading.failed) {
  try {
    new Experience({
      canvas: document.querySelector(".webgl"),
    });
  } catch (error) {
    window.cromaLoading.showError(error);
  }
}
