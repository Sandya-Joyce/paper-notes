export const MAX_LOCAL_IMAGE_FILE_SIZE = 1024 * 1024;

const allowedImageTypes = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const maxDataUrlLength = Math.ceil(MAX_LOCAL_IMAGE_FILE_SIZE / 3) * 4 + 32;
const localImageDataUrlPattern =
  /^data:image\/(?:gif|jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export function isSupportedLocalImageType(type) {
  return typeof type === "string" && allowedImageTypes.has(type.toLowerCase());
}

export function getSafeLocalImageDataUrl(value) {
  return typeof value === "string" &&
    value.length <= maxDataUrlLength &&
    localImageDataUrlPattern.test(value)
    ? value
    : null;
}
