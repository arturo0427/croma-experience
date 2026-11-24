import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";

import Experience from "./Experience/Experience.js";

const canvas = document.querySelector(".webgl");

const experience = new Experience({
  canvas,
});
