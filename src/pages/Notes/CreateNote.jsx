import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PaperAlert, PaperModal } from "../../components/feedback/PaperFeedback";
import NoteToolbar from "../../components/note/NoteToolbar";
import RichText from "../../components/note/RichText";
import TextEditor from "../../components/editor/TextEditor";
import { getNotebooks, saveNote } from "../../data/dataUtils";
import { getNotebookCover } from "../../data/notebookCovers";
import { isValidDateKey } from "../../data/plannerUtils";
import { getProfile } from "../../data/profile";
import "../../styles/create-forms.css";

function CreateNote() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [notebooks] = useState(getNotebooks);
  const profile = getProfile();
  const categories = [
    "personal",
    "work",
    "learning",
    "ideas",
    "daily",
    "gratitude",
    ...notebooks.map((notebook) => notebook.name.trim().toLowerCase()),
  ].filter((category, index, list) => list.indexOf(category) === index);
  const requestedCategory = searchParams.get("category");
  const preferredNotebook = notebooks.find(
    (notebook) => String(notebook.id) === profile.preferences.defaultNotebookId,
  );
  const preferredCategory = preferredNotebook?.name.trim().toLowerCase() || "personal";
  const requestedJournalDate = searchParams.get("journalDate");
  const [note, setNote] = useState({
    title: "",
    content: "",
    journalDate: isValidDateKey(requestedJournalDate)
      ? requestedJournalDate
      : null,
    color: "yellow",
    tags: [],
    category: categories.includes(requestedCategory)
      ? requestedCategory
      : categories.includes(preferredCategory)
        ? preferredCategory
        : "personal",
  });
  const selectedNotebook = notebooks.find(
    (notebook) =>
      notebook.name.trim().toLowerCase() === note.category.toLowerCase(),
  );
  const selectedCover = getNotebookCover(selectedNotebook?.cover);
  const notebookPaperClass = `notebook-paper--${selectedCover.id}`;

  const [tagInput, setTagInput] = useState("");
  const [validationMessage, setValidationMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const noteColors = [
    { id: "yellow", name: "Yellow", hex: "#FFF1A8" },
    { id: "blue", name: "Blue", hex: "#C9E1EF" },
    { id: "pink", name: "Pink", hex: "#F2CBD3" },
    { id: "green", name: "Green", hex: "#C8E6C9" },
    { id: "lavender", name: "Lavender", hex: "#E1BEE7" },
    { id: "peach", name: "Peach", hex: "#FFCC80" },
  ];

  const addTag = () => {
    if (tagInput.trim() && !note.tags.includes(tagInput.trim())) {
      setNote({
        ...note,
        tags: [...note.tags, tagInput.trim()],
      });
      setTagInput("");
    }
  };

  const removeTag = (tag) => {
    setNote({
      ...note,
      tags: note.tags.filter((t) => t !== tag),
    });
  };

  const handleCreate = () => {
    if (!note.title.trim()) {
      setValidationMessage("Please enter a note title.");
      return;
    }
    try {
      saveNote(note);
      navigate(
        searchParams.get("from") === "planner" &&
          isValidDateKey(note.journalDate)
          ? `/planner?date=${note.journalDate}`
          : "/notes",
      );
    } catch (error) {
      setErrorMessage("Error creating note. Please try again.");
      console.error(error);
    }
  };

  const currentColorHex = noteColors.find((c) => c.id === note.color)?.hex || "#FFF1A8";

  return (
    <div className="create-note-container">
      <div className="create-note-main">
        {/* Header */}
        <div className="create-header">
          <button className="back-link" onClick={() => navigate("/")}>
            ← Back
          </button>
          <h1 className="create-title">Create New Note</h1>
        </div>

        {/* Form */}
        <form className="create-form" onSubmit={(e) => e.preventDefault()}>
          <PaperAlert
            message={validationMessage}
            onDismiss={() => setValidationMessage("")}
          />

          {/* Title */}
          <div className="form-section form-group">
            <label className="form-label">Note Title</label>
            <input
              type="text"
              className="form-input input-block"
              placeholder="What's on your mind?"
              maxLength="100"
              value={note.title}
              onChange={(e) => {
                setNote({ ...note, title: e.target.value });
                setValidationMessage("");
              }}
            />
            <div className="char-count">{note.title.length}/100</div>
          </div>

          {/* Content */}
          <div className="form-section form-group">
            <label className="form-label">Content</label>
            <NoteToolbar />
            <TextEditor
              className={notebookPaperClass}
              value={note.content}
              onChange={(content) => setNote({ ...note, content })}
            />
          </div>

          <div className="form-section form-group">
            <label className="form-label" htmlFor="journal-date">
              Journal date
            </label>
            <input
              id="journal-date"
              type="date"
              className="form-input input-block"
              value={note.journalDate || ""}
              onChange={(event) =>
                setNote((current) => ({
                  ...current,
                  journalDate: event.target.value || null,
                }))
              }
            />
            <p className="field-hint">
              Optional. Link this note to a day in your planner.
            </p>
          </div>

          {/* Category */}
          <div className="form-section form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select input-block"
              value={note.category}
              onChange={(e) => setNote({ ...note, category: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Color Selection */}
          <div className="form-section form-group">
            <label className="form-label">Note Color</label>
            <div className="colors-grid-inline">
              {noteColors.map((color) => (
                <button
                  key={color.id}
                  className={`color-option-large ${note.color === color.id ? "active" : ""}`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() => setNote({ ...note, color: color.id })}
                  type="button"
                  title={color.name}
                >
                  {note.color === color.id && "✓"}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="form-section form-group">
            <label className="form-label">Tags</label>
            <div className="tag-input-group">
              <input
                type="text"
                className="form-input"
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <button
                type="button"
                className="tag-add-btn"
                onClick={addTag}
              >
                Add
              </button>
            </div>
            {note.tags.length > 0 && (
              <div className="tags-display">
                {note.tags.map((tag) => (
                  <span key={tag} className="tag-chip">
                    {tag}
                    <button
                      type="button"
                      className="tag-remove"
                      onClick={() => removeTag(tag)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-cancel paper-btn"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary paper-btn"
              onClick={handleCreate}
            >
              Create Note
            </button>
          </div>
        </form>
      </div>
      <PaperModal
        title="Could not create note"
        message={errorMessage}
        onClose={() => setErrorMessage("")}
      />

      {/* Preview Panel */}
      <div className="create-preview">
        <div className="preview-header">Preview</div>
        <article
          className={`note-card-preview ${notebookPaperClass}`}
          style={{ backgroundColor: currentColorHex }}
        >
          <span className="note-date-preview">Today</span>
          <h3 className="note-title-preview">{note.title || "Untitled Note"}</h3>
          {note.content ? (
            <RichText className="note-content-preview" html={note.content} />
          ) : (
            <p className="note-content-preview">Your note content will appear here...</p>
          )}
          <div className="note-footer-preview">
            <span className="note-category-badge">{note.category}</span>
            <button className="note-menu-btn">•••</button>
          </div>
        </article>

        <div className="preview-details">
          <h3>Note Details</h3>
          <div className="detail-row">
            <span className="detail-label">✏️ Title</span>
            <span className="detail-value">{note.title || "Untitled"}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">🏷️ Category</span>
            <span className="detail-value">
              {note.category.charAt(0).toUpperCase() + note.category.slice(1)}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">📖 Notebook style</span>
            <span className="detail-value">{selectedCover.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">🎨 Color</span>
            <div
              className="color-preview-dot"
              style={{ backgroundColor: currentColorHex }}
            />
          </div>
          {note.tags.length > 0 && (
            <div className="detail-row">
              <span className="detail-label">🏷️ Tags</span>
              <span className="detail-value">{note.tags.join(", ")}</span>
            </div>
          )}
          <div className="detail-row">
            <span className="detail-label">📅 Created on</span>
            <span className="detail-value">
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateNote;
