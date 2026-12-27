export const getOptimizedImageUrl = (url, width = 900) => {
  if (typeof url !== "string" || !url) return "";

  try {
    const parsed = new URL(url);
    const marker = "/image/upload/";

    if (
      parsed.hostname === "res.cloudinary.com" &&
      parsed.pathname.includes(marker)
    ) {
      const [prefix, rest] = parsed.pathname.split(marker);
      const alreadyOptimized = /(^|\/)(f_auto|q_auto|w_\d+)(,|\/)/.test(rest);
      const transformation = `f_auto,q_auto,c_limit,w_${Math.round(width)}`;

      return alreadyOptimized
        ? url
        : `${parsed.origin}${prefix}${marker}${transformation}/${rest}`;
    }
  } catch {
    return url;
  }

  return url;
};

export const getImageSrcSet = (url, widths = [420, 720, 1080]) => {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com")) {
    return undefined;
  }

  return widths
    .map((width) => `${getOptimizedImageUrl(url, width)} ${width}w`)
    .join(", ");
};
