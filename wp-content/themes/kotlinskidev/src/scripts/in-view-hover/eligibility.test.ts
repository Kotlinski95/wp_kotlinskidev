import { isEligible } from "./eligibility";

describe("isEligible", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("accepts a hover-zoom image on the page", () => {
    document.body.innerHTML = `<figure class="hover-zoom-bg"><img alt="" /></figure>`;
    const figure = document.querySelector(".hover-zoom-bg") as Element;
    expect(isEligible(figure, false)).toBe(true);
  });

  it("rejects the copy of an image rendered inside the core lightbox overlay", () => {
    document.body.innerHTML = `<div class="wp-lightbox-overlay zoom active"><div class="lightbox-image-container"><figure class="hover-zoom-bg kt-image-hover-overlay"><img alt="" /></figure></div></div>`;
    const figure = document.querySelector(".hover-zoom-bg") as Element;
    expect(isEligible(figure, false)).toBe(false);
  });
});
