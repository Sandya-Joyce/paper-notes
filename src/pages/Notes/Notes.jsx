import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  getNotebooks,
  getNotes,
  sortNotesPinnedFirst,
} from "../../data/dataUtils";
import NoteCard from "../../components/note/NoteCard";
import AppShell from "../../components/layout/AppShell";
import Header from "../../components/layout/Header";
import { PaperAlert } from "../../components/feedback/PaperFeedback";

function Notes({ favoritesOnly = false, journalOnly = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [notebooks] = useState(getNotebooks);
  const [notes, setNotes] = useState(getNotes());
  const selectedCategory = searchParams.get("category") || "all";
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const baseCategories = [
    "all",
    "personal",
    "work",
    "learning",
    "ideas",
    "daily",
    "gratitude",
  ];
  const categories = journalOnly
    ? ["all", "daily", "gratitude"]
    : [
        ...new Set([
          ...baseCategories,
          ...notebooks.map((notebook) =>
            notebook.name.trim().toLowerCase(),
          ),
          ...notes.map((note) => note.category).filter(Boolean),
        ]),
      ];

  const visibleNotes = favoritesOnly
    ? notes.filter((note) => note.favorite)
    : journalOnly
      ? notes.filter((note) =>
          ["daily", "gratitude"].includes(note.category?.toLowerCase()),
        )
      : notes;
  const filteredNotes =
    selectedCategory === "all"
      ? visibleNotes
      : visibleNotes.filter((note) => note.category === selectedCategory);
  const orderedNotes = sortNotesPinnedFirst(filteredNotes);
  const emptyTitle = favoritesOnly
    ? "No favorite notes yet"
    : journalOnly
      ? "No journal entries yet"
      : "No notes yet";
  const emptySubtitle = favoritesOnly
    ? selectedCategory === "all"
      ? "Favorite a note to see it here."
      : `No favorite notes in ${selectedCategory} yet`
    : journalOnly
      ? selectedCategory === "all"
        ? "Daily and gratitude entries will appear here."
        : `No ${selectedCategory} entries yet`
      : selectedCategory === "all"
        ? "Start creating your first note!"
        : `No notes in ${selectedCategory} category yet`;

  const updateListedNote = (updatedNote) => {
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === updatedNote.id ? updatedNote : note
      )
    );
  };

  const removeListedNote = (id) => {
    setNotes((currentNotes) => currentNotes.filter((note) => note.id !== id));
  };

  const addListedNote = (note) => {
    setNotes((currentNotes) => [note, ...currentNotes]);
  };

  return (
    <AppShell>
      <main className="main">
        <Header showNewNote={false} />
        <PaperAlert
          variant="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage("")}
        />
        
        <section className="notes-page-container">
          <div className="notes-header">
            <div>
              <span className="small-label">YOUR NOTES</span>
              <h2>
                {favoritesOnly
                  ? "Favorite Notes"
                  : journalOnly
                    ? "Journal"
                    : selectedCategory !== "all"
                      ? `${selectedCategory.charAt(0).toUpperCase()}${selectedCategory.slice(1)} Notes`
                      : "All Notes"}
              </h2>
              <p className="notes-count">{filteredNotes.length} note{filteredNotes.length !== 1 ? "s" : ""}</p>
            </div>
            <button
              className="write-btn"
              onClick={() =>
                navigate(
                  `/notes/create${
                    journalOnly
                      ? "?category=daily"
                      : selectedCategory !== "all"
                        ? `?category=${encodeURIComponent(selectedCategory)}`
                        : ""
                  }`,
                )
              }
            >
              {journalOnly ? "✎ New Journal Entry" : "✎ New Note"}
            </button>
          </div>

          <div className="category-filter">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-tab ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => {
                  const nextParams = new URLSearchParams(searchParams);
                  if (cat === "all") {
                    nextParams.delete("category");
                  } else {
                    nextParams.set("category", cat);
                  }
                  setSearchParams(nextParams);
                }}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">{emptyTitle}</p>
              <p className="empty-subtitle">{emptySubtitle}</p>
            </div>
          ) : (
            <div className="notes-grid">
              {orderedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  notebookCover={
                    notebooks.find(
                      (notebook) =>
                        notebook.name.trim().toLowerCase() ===
                        note.category?.toLowerCase(),
                    )?.cover
                  }
                  onClick={() => navigate(`/notes/${note.id}`)}
                  onNoteChange={updateListedNote}
                  onNoteDelete={removeListedNote}
                  onNoteDuplicate={addListedNote}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
}

export default Notes;