import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function NoteHeader({
  note,
  onSave,
  isSaved,
  onToggleFavorite,
  onDuplicate,
  onDelete,
}) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="note-header">
      <button className="back-btn" onClick={() => navigate("/notes")}>
        ← Back to Notes
      </button>

      <div className="note-header-actions">
        <span className="autosave">{isSaved ? "✓ Saved" : "Unsaved changes"}</span>
        <button
          type="button"
          className="icon-btn"
          aria-label={note.favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={Boolean(note.favorite)}
          onClick={onToggleFavorite}
        >
          {note.favorite ? "⭐" : "☆"}
        </button>

        <button type="button" className="save-btn" onClick={onSave}>
          {isSaved ? "✓ Saved" : "Save Note"}
        </button>

        <div className="note-header-overflow" ref={menuRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label="More note actions"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            •••
          </button>
          {menuOpen && (
            <div className="note-header-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDuplicate();
                  closeMenu();
                }}
              >
                Duplicate
              </button>
              <button
                type="button"
                role="menuitem"
                className="note-header-menu-delete"
                onClick={() => {
                  closeMenu();
                  onDelete();
                }}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default NoteHeader;