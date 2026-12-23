export function getSafePlannerStickerSrc(value) {
  return typeof value === "string" &&
    /^\/stickers\/[a-z0-9-]+\.svg$/.test(value)
    ? value
    : null;
}
