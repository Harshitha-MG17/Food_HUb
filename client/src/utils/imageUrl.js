/**
 * Resolves a full image URL whether it is a remote URL (https://) or a local uploaded relative path.
 * Falls back to default asset placeholder if missing.
 */
export const getImageUrl = (imagePath, fallback = "/assets/hamburger.png") => {
  if (!imagePath) return fallback;
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const serverOrigin = apiBase.replace(/\/api\/?$/, "");
  const normalizedPath = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return `${serverOrigin}${normalizedPath}`;
};

export default getImageUrl;
