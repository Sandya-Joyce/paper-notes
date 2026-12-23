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
import { deleteNotebook, updateNotebook } from "../../data/dataUtils";
import { PaperAlert, PaperModal } from "../../components/feedback/PaperFeedback";
import NotebookActionsMenu from "../../components/notebook/NotebookActionsMenu";

function Notes({ favoritesOnly = false, journalOnly = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [notebooks, setNotebooks] = useState(getNotebooks);
  const [notes, setNotes] = useState(getNotes());
  const selectedCategory = searchParams.get("category") || "all";
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const currentNotebook = !favoritesOnly && !journalOnly
    ? notebooks.find((notebook) =>
        notebook.name.trim().toLowerCase() === selectedCategory,
      )
    : null;

  const saveNotebookName = (event) => {
    event.preventDefault();
    const name = renameValue.trim();
    if (!currentNotebook || !name) {
      setRenameError("Enter a notebook name.");
      return;
    }
    try {
      updateNotebook(currentNotebook.id, { name });
      setNotebooks(getNotebooks());
      setNotes(getNotes());
      setSearchParams({ category: name.toLowerCase() });
      setRenameOpen(false);
      setRenameError("");
    } catch (error) {
      console.error("Could not rename notebook.", error);
      setRenameError("Could not rename this notebook. Please try again.");
    }
  };

  const confirmNotebookDelete = () => {
    if (!currentNotebook) return;
    try {
      deleteNotebook(currentNotebook.id);
      navigate("/notebooks");
    } catch (error) {
      console.error("Could not delete notebook.", error);
      setSuccessMessage("Could not delete this notebook. Please try again.");
    }
    setDeleteOpen(false);
  };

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
            <div className="notes-header-actions">
              {currentNotebook && (
                <NotebookActionsMenu
                  notebook={currentNotebook}
                  open={menuOpen}
                  onOpenChange={setMenuOpen}
                  variant="page"
                  className="notebook-page-actions"
                  onRename={(target) => {
                    setRenameValue(target.name);
                    setRenameError("");
                    setRenameOpen(true);
                  }}
                  onEdit={(target) => navigate(`/notebooks/create?id=${target.id}`)}
                  onDelete={() => setDeleteOpen(true)}
                />
              )}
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
        {renameOpen && currentNotebook && (
          <div
            className="notebook-rename-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setRenameOpen(false);
            }}
          >
            <form
              className="notebook-rename-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="notebook-page-rename-title"
              onSubmit={saveNotebookName}
            >
              <h2 id="notebook-page-rename-title">Rename notebook</h2>
              <label htmlFor="notebook-page-rename-input">Notebook name</label>
              <input
                id="notebook-page-rename-input"
                autoFocus
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
              />
              {renameError && <p className="notebook-rename-error">{renameError}</p>}
              <div className="notebook-rename-actions">
                <button type="button" onClick={() => setRenameOpen(false)}>Cancel</button>
                <button type="submit">Save name</button>
              </div>
            </form>
          </div>
        )}
      </main>
      <PaperModal
        title="Delete this notebook?"
        message={deleteOpen && currentNotebook
          ? `“${currentNotebook.name}” will be removed. Its notes and planner entries will remain.`
          : ""}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmNotebookDelete}
        confirmLabel="Delete notebook"
      />
    </AppShell>
  );
}

export default Notes;
