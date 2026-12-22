const storageKey = "kalatmak-mosaic:gallery-position";

type GalleryPosition = { y: number; progress: number | null; width: number };

export function rememberGalleryPosition(progress: number | null, offset = 0) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ y: offset, progress, width: window.innerWidth }));
  } catch {
    // Normal browser history remains available when storage is disabled.
  }
}

export function readGalleryPosition(): GalleryPosition | null {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (!saved) return null;
    const value = JSON.parse(saved);
    if (!Number.isFinite(value.y) || value.y < 0 || !Number.isFinite(value.width) || value.width <= 0 ||
      (value.progress !== null && (!Number.isFinite(value.progress) || value.progress < 0 || value.progress > 1))) return null;
    return { y: value.y, progress: value.progress, width: value.width };
  } catch {
    return null;
  }
}
