import { useEffect, useState } from "react";
import { getSafeGiphyEmbedUrl, getSafeGiphyMediaUrl } from "../../data/giphyUtils";

const giphyApiKey = import.meta.env.VITE_GIPHY_API_KEY?.trim();

function GiphyStickerPicker({ onStickerSelect }) {
  const [query, setQuery] = useState("");
  const [stickers, setStickers] = useState([]);
  const [status, setStatus] = useState(giphyApiKey ? "loading" : "missing-key");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!giphyApiKey) {
      setStatus("missing-key");
      return undefined;
    }

    const controller = new AbortController();
    const searchTerm = query.trim();
    const endpoint = searchTerm ? "search" : "trending";
    const timeout = window.setTimeout(async () => {
      setStatus("loading");
      setErrorMessage("");

      try {
        const url = new URL(`https://api.giphy.com/v1/stickers/${endpoint}`);
        url.searchParams.set("api_key", giphyApiKey);
        url.searchParams.set("limit", "24");
        url.searchParams.set("rating", "g");
        if (searchTerm) url.searchParams.set("q", query);

        const response = await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`GIPHY request failed (${response.status}).`);
        }

        const result = await response.json();
        if (!Array.isArray(result?.data)) {
          throw new Error("GIPHY returned an unexpected response.");
        }

        const nextStickers = result.data.map((item, index) => {
          const rendition =
            item?.images?.fixed_width_small_still ??
            item?.images?.fixed_width_small ??
            item?.images?.fixed_width;
          const embedUrl = getSafeGiphyEmbedUrl(item?.embed_url);
          const title =
            typeof item?.alt_text === "string" && item.alt_text.trim()
              ? item.alt_text
              : typeof item?.title === "string" && item.title.trim()
                ? item.title
                : "GIPHY sticker";

          const imageUrl =
            getSafeGiphyMediaUrl(rendition?.webp) ??
            getSafeGiphyMediaUrl(rendition?.url);

          return {
            id:
              typeof item?.id === "string" && item.id
                ? item.id
                : `sticker-${index}`,
            embedUrl,
            imageUrl,
            title,
          };
        });

        if (controller.signal.aborted) return;
        setStickers(nextStickers);
        setStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) return;

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load GIPHY stickers.",
        );
        setStatus("error");
      }
    }, searchTerm ? 350 : 0);

    setStatus("loading");
    setStickers([]);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="giphy-sticker-picker">
      <input
        type="search"
        className="giphy-sticker-search"
        aria-label="Search animated stickers"
        placeholder="Search animated stickers..."
        maxLength={50}
        value={query}
        disabled={!giphyApiKey}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div className="giphy-sticker-results" aria-live="polite">
        {status === "missing-key" && (
          <p className="giphy-picker-message">
            Add <code>VITE_GIPHY_API_KEY</code> to <code>.env.local</code> and
            restart the app to enable animated stickers.
          </p>
        )}
        {status === "loading" && (
          <p className="giphy-picker-message" role="status">
            Loading stickers...
          </p>
        )}
        {status === "error" && (
          <p className="giphy-picker-message" role="alert">
            {errorMessage}
          </p>
        )}
        {status === "ready" && stickers.length === 0 && (
          <p className="giphy-picker-message">No stickers found.</p>
        )}
        {status === "ready" && stickers.length > 0 && (
          <div className="giphy-sticker-grid">
            {stickers.map((sticker, index) => (
              <button
                key={`${sticker.id}-${index}`}
                type="button"
                className="giphy-sticker-option"
                aria-label={`Insert ${sticker.title}`}
                title={sticker.title}
                disabled={!sticker.embedUrl}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onStickerSelect(sticker)}
              >
                {sticker.imageUrl ? (
                  <img
                    src={sticker.imageUrl}
                    alt=""
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span>{sticker.title}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="giphy-picker-attribution">
        <span>Searches go directly to GIPHY</span>
        <a href="https://giphy.com" target="_blank" rel="noreferrer">
          Powered By GIPHY
        </a>
      </div>
    </div>
  );
}

export default GiphyStickerPicker;
