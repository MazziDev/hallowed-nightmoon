const CLOUDINARY_BASE = "https://res.cloudinary.com";

export interface CloudinaryTransformOptions {
  width?: number;
  quality?: string | number;
  format?: "auto" | "jpg" | "png" | "webp" | "avif";
  extra?: string;
}

export function buildCloudinaryUrl(
  publicId: string,
  options: CloudinaryTransformOptions = {}
): string {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    return publicId;
  }

  const parts: string[] = [];

  if (options.quality) {
    parts.push(`q_${options.quality}`);
  } else {
    parts.push("q_auto");
  }

  if (options.format) {
    parts.push(`f_${options.format}`);
  } else {
    parts.push("f_auto");
  }

  if (options.width) {
    parts.push(`w_${options.width}`);
  }

  if (options.extra) {
    parts.push(options.extra);
  }

  const transform = parts.join(",");
  return `${CLOUDINARY_BASE}/${cloudName}/image/upload/${transform}/${publicId}`;
}

export function getEquirectangularUrl(width?: number) {
  const base = process.env.NEXT_PUBLIC_CLOUDINARY_EQUIRECT_URL ?? process.env.CLOUDINARY_URL_EQUIRECT;
  if (!base) {
    return "";
  }

  if (!width) {
    return base;
  }

  return base.replace(
    "/upload/",
    // Force lossless delivery to keep the terminator free from block artifacts.
    `/upload/w_${width},f_png,q_auto:best/`
  );
}

export function getPlaqueTemplatePublicId() {
  return process.env.CLOUDINARY_PLAQUE_TEMPLATE_ID ?? "nightmoon/plaque-base";
}

function injectTransformSegment(url: string, transform: string) {
  const marker = "/upload/";
  const index = url.indexOf(marker);
  if (index === -1) {
    return url;
  }
  return `${url.slice(0, index + marker.length)}${transform}/${url.slice(index + marker.length)}`;
}

export function getLunarReliefUrl(width?: number) {
  const base = getEquirectangularUrl(width);
  if (!base) {
    return "";
  }
  return injectTransformSegment(base, "e_grayscale:100,e_gamma:0.9,e_contrast:40,e_sharpen:60");
}

export function getLunarEnvironmentUrl(width?: number) {
  const base = getEquirectangularUrl(width);
  if (!base) {
    return "";
  }
  return injectTransformSegment(base, "e_brightness:35,e_contrast:18,e_saturation:-80,e_gamma:1.1");
}
