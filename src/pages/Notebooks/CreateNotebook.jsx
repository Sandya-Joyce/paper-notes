import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PaperAlert, PaperModal } from "../../components/feedback/PaperFeedback";
import NotebookCover from "../../components/notebook/NotebookCover";
import { getNotebook, saveNotebook, updateNotebook } from "../../data/dataUtils";
import { NOTEBOOK_COVERS } from "../../data/notebookCovers";
import "../../styles/create-forms.css";

function CreateNotebook() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [initialState] = useState(() => {
    const requestedId = Number(searchParams.get("id"));
    const existing =
      Number.isSafeInteger(requestedId) && requestedId > 0
        ? getNotebook(requestedId)
        : null;
    return {
      id: existing?.id ?? null,
      notebook: existing
        ? {
            name: existing.name,
            cover: existing.cover,
            color: existing.color,
            folder: existing.folder,
          }
        : {
            name: "",
            cover: "classic-paper",
            color: "#f7f0df",
            folder: "No folder",
          },
    };
  });
  const [notebook, setNotebook] = useState(initialState.notebook);
  const [validationMessage, setValidationMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const colors = [
    "#f7f0df",
    "#fef5e7",
    "#c8e6c9",
    "#b3e5fc",
    "#b39ddb",
    "#f8bbd0",
    "#ffcc80",
    "#a1887f",
    "#46515e",
  ];

  const handleSave = (event) => {
    event.preventDefault();
    if (!notebook.name.trim()) {
      setValidationMessage("Please enter a notebook name.");
      return;
    }
    try {
      const savedNotebook = initialState.id
        ? updateNotebook(initialState.id, notebook)
        : saveNotebook(notebook);
      if (!savedNotebook) {
        throw new Error("The notebook no longer exists.");
      }
      navigate("/notebooks");
    } catch (error) {
      setErrorMessage("Could not save this notebook. Please try again.");
      console.error(error);
    }
  };

  return (
    <div className="create-container">
      <div className="create-main">
        {/* Header */}
        <div className="create-header">
          <button className="back-link" onClick={() => navigate("/notebooks")}>
            ← Back
          </button>
          <h1 className="create-title">
            {initialState.id ? "Edit Notebook" : "Create New Notebook"}
          </h1>
        </div>

        {/* Form Steps */}
        <form className="create-form" onSubmit={handleSave}>
          <PaperAlert
            message={validationMessage}
            onDismiss={() => setValidationMessage("")}
          />

          {/* Step 1: Notebook Name */}
          <div className="form-section">
            <h2 className="section-title">1. Notebook Name</h2>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. My Travel Journal"
              maxLength="50"
              value={notebook.name}
              onChange={(e) => {
                setNotebook({ ...notebook, name: e.target.value });
                setValidationMessage("");
              }}
            />
            <div className="char-count">
              {notebook.name.length}/50
            </div>
          </div>

          {/* Step 2: Choose Cover */}
          <div className="form-section">
            <h2 className="section-title">2. Choose a cover</h2>
            <div className="covers-grid">
              {NOTEBOOK_COVERS.map((cover) => (
                <button
                  key={cover.id}
                  className={`cover-option ${notebook.cover === cover.id ? "active" : ""}`}
                  onClick={() =>
                    setNotebook((current) => ({
                      ...current,
                      cover: cover.id,
                      color: cover.color || current.color,
                    }))
                  }
                  type="button"
                  aria-pressed={notebook.cover === cover.id}
                >
                  <NotebookCover
                    cover={cover.id}
                    color={cover.color || notebook.color}
                    size="option"
                  />
                  <span className="cover-name">{cover.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Choose Color */}
          <div className="form-section">
            <h2 className="section-title">3. Choose a color</h2>
            <div className="colors-grid">
              {colors.map((color) => (
                <button
                  key={color}
                  className={`color-option ${notebook.color === color ? "active" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setNotebook({ ...notebook, color })}
                  type="button"
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Step 4: Folder Selection */}
          <div className="form-section">
            <h2 className="section-title">4. Add to (optional)</h2>
            <select
              className="form-select"
              value={notebook.folder}
              onChange={(e) => setNotebook({ ...notebook, folder: e.target.value })}
            >
              <option>No folder</option>
              <option>Work</option>
              <option>Personal</option>
              <option>Creative</option>
              <option>Learning</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-cancel"
              onClick={() => navigate("/notebooks")}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialState.id ? "Save Changes" : "Create Notebook"}
            </button>
          </div>
        </form>
      </div>
      <PaperModal
        title="Could not create notebook"
        message={errorMessage}
        onClose={() => setErrorMessage("")}
      />

      {/* Preview Panel */}
      <div className="create-preview">
        <div className="preview-header">Preview</div>
        <NotebookCover
          cover={notebook.cover}
          color={notebook.color}
          title={notebook.name || "Untitled"}
          size="preview"
        />

        <div className="preview-details">
          <h3>Notebook Details</h3>
          <div className="detail-row">
            <span className="detail-label">✏️ Name</span>
            <span className="detail-value">{notebook.name || "Untitled"}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">📖 Cover</span>
            <span className="detail-value">
              {NOTEBOOK_COVERS.find((cover) => cover.id === notebook.cover)?.name ||
                "Classic Paper"}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">🎨 Color</span>
            <span className="detail-value" style={{ color: notebook.color }}>
              ●●●●●
            </span>
          </div>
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

export default CreateNotebook;
