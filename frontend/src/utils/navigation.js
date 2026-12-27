export const getSafeRedirect = (search, fallback = "/") => {
  const redirect = new URLSearchParams(search).get("redirect");
  if (
    redirect &&
    redirect.startsWith("/") &&
    !redirect.startsWith("//") &&
    !redirect.includes("\\")
  ) {
    return redirect;
  }
  return fallback;
};
