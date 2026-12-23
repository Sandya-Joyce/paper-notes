import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getNotes } from "../../data/dataUtils";

function NoteSearch({ isOpen, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const normalizedQuery = query.trim().toLowerCase();
  const results = getNotes()
    .filter((note) => {
      const tags = Array.isArray(note.tags) ? note.tags.join(" ") : note.tag || "";
      const searchableText = [
        note.title,
        note.content,
        note.category,
        tags,
      ]
        .join(" ")
        .toLowerCase();

      return !normalizedQuery || searchableText.includes(normalizedQuery);
    })
    .slice(0, 8);

  const openNote = (note) => {
    onClose();
    navigate(`/notes/${note.id}`);
  };

  return (
    <div
      className="search-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-search-title"
      >
        <div className="search-dialog-header">
          <h2 id="note-search-title">Search notes</h2>
          <button
            type="button"
            className="search-dialog-close"
            aria-label="Close search"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <input
          ref={inputRef}
          className="search-dialog-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search title, content, category, or tag..."
          aria-label="Search notes"
        />
        <div className="search-results" aria-live="polite">
          {results.length ? (
            results.map((note) => (
              <button
                type="button"
                className="search-result"
                key={note.id}
                onClick={() => openNote(note)}
              >
                <strong>{note.title || "Untitled note"}</strong>
                <span>
                  {[note.category, note.date].filter(Boolean).join(" · ")}
                </span>
              </button>
            ))
          ) : (
            <p className="search-empty">No notes match “{query}”.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default NoteSearch;
