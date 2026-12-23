import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  deleteNote,
  getNote,
  getNotebooks,
  saveNote,
  updateNote,
} from "../../data/dataUtils";
import { getNotebookCover } from "../../data/notebookCovers";
import { PaperModal } from "../../components/feedback/PaperFeedback";
import NoteHeader from "../../components/note/NoteHeader";
import NoteToolbar from "../../components/note/NoteToolbar";
import TextEditor from "../../components/editor/TextEditor";

function NotePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const noteId = Number(id);
  const [notebooks] = useState(getNotebooks);
  const [note, setNote] = useState(() => getNote(noteId));
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaved, setIsSaved] = useState(true);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const selectedNotebook = notebooks.find(
    (notebook) =>
      notebook.name.trim().toLowerCase() === note?.category?.toLowerCase(),
  );
  const notebookPaperClass = `notebook-paper--${getNotebookCover(selectedNotebook?.cover).id}`;

  useEffect(() => {
    setNote(getNote(noteId));
    setIsSaved(true);
  }, [noteId]);

  const saveChanges = () => {
    if (!note) return;

    try {
      const savedNote = updateNote(noteId, note);
      if (savedNote) {
        navigate("/notes", {
          state: { successMessage: "Note saved successfully!" },
        });
      } else {
        setErrorMessage("This note could not be found. Please return to your notes.");
      }
    } catch (error) {
      setErrorMessage("Error saving note. Please try again.");
      console.error(error);
    }
  };

  const updateNoteFields = (changes) => {
    if (!note) return;

    try {
      const updatedNote = updateNote(noteId, { ...note, ...changes });
      if (!updatedNote) throw new Error("Note not found");
      setNote(updatedNote);
      setIsSaved(true);
    } catch (error) {
      console.error("Error updating note:", error);
      setErrorMessage("Could not update this note. Please try again.");
    }
  };

  const duplicateCurrentNote = () => {
    if (!note) return;

    try {
      const copyData = {
        ...note,
        title: `${note.title || "Untitled"} (copy)`,
        favorite: false,
        pinned: false,
      };
      delete copyData.id;
      delete copyData.createdAt;
      delete copyData.updatedAt;
      const duplicate = saveNote(copyData);
      navigate(`/notes/${duplicate.id}`);
    } catch (error) {
      console.error("Error duplicating note:", error);
      setErrorMessage("Could not duplicate this note. Please try again.");
    }
  };

  const confirmDelete = () => {
    try {
      deleteNote(noteId);
      navigate("/notes", {
        state: { successMessage: "Note deleted successfully!" },
      });
    } catch (error) {
      console.error("Error deleting note:", error);
      setDeleteConfirmation(false);
      setErrorMessage("Could not delete this note. Please try again.");
    }
  };

  if (!note) {
    return (
      <main className="note-page">
        <p className="alert alert-warning">This note could not be found.</p>
        <button className="back-btn" onClick={() => navigate("/notes")}>
          ← Back to Notes
        </button>
      </main>
    );
  }

  return (
    <div className="note-page">
      <NoteHeader
        note={note}
        onSave={saveChanges}
        isSaved={isSaved}
        onToggleFavorite={() =>
          updateNoteFields({ favorite: !note.favorite })
        }
        onDuplicate={duplicateCurrentNote}
        onDelete={() => setDeleteConfirmation(true)}
      />
      
      <div className="note-container">
        <NoteToolbar />
        
        <div className="note-editor-section">
          <input
            type="text"
            className="note-title-input"
            value={note.title}
            onChange={(e) => {
              const title = e.target.value;
              setNote((currentNote) => ({ ...currentNote, title }));
              setIsSaved(false);
            }}
            placeholder="Note title..."
          />
          <label className="note-journal-date">
            <span>Journal date <small>Optional planner link</small></span>
            <input
              type="date"
              value={note.journalDate || ""}
              onChange={(event) => {
                const journalDate = event.target.value || null;
                setNote((currentNote) => ({
                  ...currentNote,
                  journalDate,
                }));
                setIsSaved(false);
              }}
            />
          </label>
          
          <TextEditor
            className={notebookPaperClass}
            value={note.content}
            onChange={(content) => {
              setNote((currentNote) => ({ ...currentNote, content }));
              setIsSaved(false);
            }}
          />
        </div>
      </div>
      <PaperModal
        title="Note action failed"
        message={errorMessage}
        onClose={() => setErrorMessage("")}
      />
      <PaperModal
        title="Delete note?"
        message={
          deleteConfirmation
            ? `“${note.title || "Untitled"}” will be permanently deleted.`
            : ""
        }
        onClose={() => setDeleteConfirmation(false)}
        onConfirm={confirmDelete}
        confirmLabel="Delete note"
      />
    </div>
  );
}

export default NotePage;