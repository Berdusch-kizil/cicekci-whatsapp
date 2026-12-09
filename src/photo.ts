import { esc } from "./format";

const EXTENSIONS = ["png", "jpg", "jpeg", "webp"];

function src(name: string, extension: string): string {
  return `${import.meta.env.BASE_URL}images/${name}.${extension}`;
}

export interface PhotoOptions {
  alt: string;
  width: number;
  height: number;
  eager?: boolean;
}

export function photoImg(name: string, { alt, width, height, eager = false }: PhotoOptions): string {
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img data-photo="${esc(name)}" src="${src(name, EXTENSIONS[0])}" alt="${esc(alt)}" width="${width}" height="${height}" ${loading} decoding="async">`;
}

function tryNextExtension(img: HTMLImageElement): void {
  const name = img.dataset.photo;
  if (!name) return;

  const next = Number(img.dataset.tries ?? "0") + 1;
  if (next < EXTENSIONS.length) {
    img.dataset.tries = String(next);
    img.src = src(name, EXTENSIONS[next]);
    return;
  }
  img.closest(".photo")?.classList.add("is-missing");
}

export function initPhotos(): void {
  document.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      if (target instanceof HTMLImageElement && target.dataset.photo) tryNextExtension(target);
    },
    true,
  );

  document.querySelectorAll<HTMLImageElement>("img[data-photo]").forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) tryNextExtension(img);
  });

  if (import.meta.env.DEV) document.documentElement.classList.add("dev");
}
