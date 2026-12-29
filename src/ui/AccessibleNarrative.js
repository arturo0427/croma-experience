// Keep one readable version of the story outside ScrollTrigger's visibility states.
// Clone the existing copy so editorial changes cannot leave two different stories.
export default class AccessibleNarrative {
  constructor() {
    this.sources = [];
    this.copies = [];

    this.copy(
      document.querySelector(".hero h1"),
      ".hero__statement, .focus__heading, .focus__description, .discovery__title",
    );
    this.copy(document.querySelector(".closing__composition"), ".closing__content", true);
  }

  copy(anchor, selector, before = false) {
    const container = document.createElement("div");
    container.className = "sr-only";

    for (const source of document.querySelectorAll(selector)) {
      const copy = source.cloneNode(true);
      for (const element of [copy, ...copy.querySelectorAll("*")]) {
        for (const attribute of ["class", "id", "style", "aria-hidden"]) {
          element.removeAttribute(attribute);
        }
      }
      container.appendChild(copy);
      this.sources.push([source, source.getAttribute("aria-hidden")]);
      source.setAttribute("aria-hidden", "true");
    }

    anchor[before ? "before" : "after"](container);
    this.copies.push(container);
  }

  destroy() {
    for (const [source, previous] of this.sources) {
      if (previous === null) source.removeAttribute("aria-hidden");
      else source.setAttribute("aria-hidden", previous);
    }
    this.copies.forEach((copy) => copy.remove());
    this.sources = [];
    this.copies = [];
  }
}
