export function getSafeGiphyMediaUrl(value) {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);
    const isGiphyHost =
      url.hostname === "giphy.com" || url.hostname.endsWith(".giphy.com");

    if (
      url.protocol !== "https:" ||
      !isGiphyHost ||
      url.username ||
      url.password ||
      url.port
    ) {
      return null;
    }

    return value;
  } catch {
    return null;
  }
}

export function getSafeGiphyEmbedUrl(value) {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "giphy.com" ||
      url.username ||
      url.password ||
      url.port ||
      !/^\/embed\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
    ) {
      return null;
    }

    return value;
  } catch {
    return null;
  }
}
