import { getImageSrcSet, getOptimizedImageUrl } from "./image";

describe("Cloudinary image optimization", () => {
  const original =
    "https://res.cloudinary.com/demo/image/upload/v123/dish.png";

  test("adds automatic format, quality, and width transformations", () => {
    expect(getOptimizedImageUrl(original, 720)).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_720/v123/dish.png"
    );
  });

  test("does not transform non-Cloudinary URLs or already optimized URLs", () => {
    expect(getOptimizedImageUrl("https://example.com/dish.jpg", 500)).toBe(
      "https://example.com/dish.jpg"
    );
    const optimized = getOptimizedImageUrl(original, 420);
    expect(getOptimizedImageUrl(optimized, 900)).toBe(optimized);
  });

  test("builds responsive srcsets only for Cloudinary URLs", () => {
    expect(getImageSrcSet(original, [420, 720])).toContain("w_420");
    expect(getImageSrcSet(original, [420, 720])).toContain("720w");
    expect(getImageSrcSet("https://example.com/dish.jpg")).toBeUndefined();
  });
});
