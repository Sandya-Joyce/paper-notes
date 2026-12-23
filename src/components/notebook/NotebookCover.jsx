import { getNotebookCover } from "../../data/notebookCovers";

function NotebookCover({ cover, color, title, size = "card" }) {
  const selectedCover = getNotebookCover(cover);
  const safeColor =
    typeof color === "string" && /^#[\da-f]{3,8}$/i.test(color)
      ? color
      : selectedCover.color || "#f7f0df";

  return (
    <div
      className={`notebook-cover-art notebook-cover-art--${size} notebook-cover-art--${selectedCover.id}`}
      style={{ "--notebook-cover-color": safeColor }}
      aria-hidden="true"
    >
      <span className="notebook-cover-bindings" />
      <span className="notebook-cover-symbol">{selectedCover.icon}</span>
      {title && <span className="notebook-cover-title">{title}</span>}
    </div>
  );
}

export default NotebookCover;
