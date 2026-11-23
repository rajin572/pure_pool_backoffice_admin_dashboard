export const getBaseUrl = () => {
  return import.meta.env.VITE_PUBLIC_SERVER_URL;
};

export const getImageUrl = () => {
  return import.meta.env.VITE_PUBLIC_IMAGE_URL;
};

/**
 * Turn a stored file path into a URL. Cloudinary uploads are already absolute and
 * pass through; local-storage paths (`/uploads/…`) get the server origin prepended.
 */
export const resolveImageUrl = (path?: string | null) => {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const base = (getImageUrl() || "").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
};
