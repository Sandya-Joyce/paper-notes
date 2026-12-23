import { useState } from "react";
import { plannerStickerCategories } from "../../data/plannerStickers";

function PlannerStickerPicker({ onStickerSelect }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const stickers = plannerStickerCategories
    .filter((group) => category === "all" || group.id === category)
    .flatMap((group) => group.items)
    .filter((sticker) => sticker.label.toLowerCase().includes(search));

  return (
    <div className="planner-sticker-picker">
      <input
        type="search"
        className="planner-sticker-search"
        aria-label="Search planner stickers"
        placeholder="Search planner stickers..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div
        className="planner-sticker-categories"
        role="group"
        aria-label="Planner sticker categories"
      >
        <button
          type="button"
          className={category === "all" ? "active" : ""}
          aria-pressed={category === "all"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setCategory("all")}
        >
          All
        </button>
        {plannerStickerCategories.map((group) => (
          <button
            key={group.id}
            type="button"
            className={category === group.id ? "active" : ""}
            aria-pressed={category === group.id}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setCategory(group.id)}
          >
            {group.label}
          </button>
        ))}
      </div>

      <div className="planner-sticker-grid">
        {stickers.map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            className="planner-sticker-option"
            aria-label={`Insert ${sticker.label} sticker`}
            title={sticker.label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onStickerSelect(sticker)}
          >
            <img src={sticker.src} alt="" />
            <span>{sticker.label}</span>
          </button>
        ))}
        {stickers.length === 0 && (
          <p className="planner-sticker-empty">No stickers found.</p>
        )}
      </div>
    </div>
  );
}

export default PlannerStickerPicker;
