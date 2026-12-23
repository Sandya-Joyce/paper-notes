import { createElement, Fragment } from "react";
import { getSafeGiphyEmbedUrl } from "../../data/giphyUtils";
import { getSafeLocalImageDataUrl } from "../../data/localImageUtils";
import { getSafePlannerStickerSrc } from "../../data/plannerStickerUtils";

const allowedTags = new Set([
  "blockquote",
  "br",
  "div",
  "em",
  "li",
  "ol",
  "p",
  "s",
  "span",
  "strong",
  "u",
  "ul",
]);

const tagAliases = {
  b: "strong",
  font: "span",
  i: "em",
  strike: "s",
};

const allowedFonts = new Map(
  ["DM Sans", "Caveat", "Georgia", "Arial", "Courier New"].map((font) => [
    font.toLowerCase(),
    font,
  ])
);

const safeColorPattern =
  /^(#[\da-f]{3,8}|rgba?\([\d.%\s,]+\)|[a-z]{3,20})$/i;

function getSafeFont(font) {
  const normalizedFont = font
    ?.split(",")[0]
    .replace(/^["']|["']$/g, "")
    .trim()
    .toLowerCase();

  return allowedFonts.get(normalizedFont);
}

function renderNode(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const sourceTag = node.tagName.toLowerCase();
  if (sourceTag === "iframe") {
    const src = getSafeGiphyEmbedUrl(node.getAttribute("src"));
    if (!src) return null;

    return createElement("iframe", {
      key,
      src,
      title: node.getAttribute("title")?.slice(0, 120) || "GIPHY sticker",
      className: "journal-sticker-embed",
      loading: "lazy",
      allowFullScreen: true,
    });
  }
  if (sourceTag === "img") {
    const plannerStickerSrc = getSafePlannerStickerSrc(
      node.getAttribute("src")
    );
    const src =
      plannerStickerSrc ||
      getSafeLocalImageDataUrl(node.getAttribute("src"));
    if (!src) return null;

    return createElement("img", {
      key,
      src,
      alt:
        node.getAttribute("alt")?.slice(0, 100) ||
        (plannerStickerSrc ? "Planner sticker" : "Note image"),
      className: plannerStickerSrc
        ? "planner-sticker-image"
        : "note-local-image",
      loading: "lazy",
    });
  }

  const tag = tagAliases[sourceTag] || sourceTag;
  const children = Array.from(node.childNodes).map((child, index) =>
    renderNode(child, index)
  );

  if (!allowedTags.has(tag)) {
    return createElement(Fragment, { key }, ...children);
  }

  const style = {};
  const color =
    node.style.color ||
    (sourceTag === "font" ? node.getAttribute("color") : "");
  const backgroundColor = node.style.backgroundColor;
  const fontSize = /^(1\.5|2|2\.5)em$/.test(node.style.fontSize)
    ? node.style.fontSize
    : "";
  const fontFamily = getSafeFont(
    sourceTag === "font" ? node.getAttribute("face") : node.style.fontFamily
  );

  if (color && safeColorPattern.test(color)) style.color = color;
  if (backgroundColor && safeColorPattern.test(backgroundColor)) {
    style.backgroundColor = backgroundColor;
  }
  if (fontSize) style.fontSize = fontSize;
  if (fontFamily) style.fontFamily = fontFamily;

  return createElement(
    tag,
    {
      key,
      ...(Object.keys(style).length ? { style } : {}),
    },
    ...children
  );
}

function RichText({ html, className }) {
  const parsed = new DOMParser().parseFromString(html || "", "text/html");
  const children = Array.from(parsed.body.childNodes).map((node, index) =>
    renderNode(node, index)
  );

  return createElement("div", { className }, ...children);
}

export default RichText;
