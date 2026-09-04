import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveNotebook } from "../../data/dataUtils";
import "../../styles/create-forms.css";

function CreateNotebook() {
  const navigate = useNavigate();
  const [notebook, setNotebook] = useState({
    name: "",
    cover: "classic-paper",
    color: "#f7f0df",
    folder: "No folder",
  });

  const covers = [
    { id: "classic-paper", name: "Classic Paper", icon: "📄" },
    { id: "lined", name: "Lined Notebook", icon: "📓" },
    { id: "grid", name: "Grid Notebook", icon: "⊞" },
    { id: "craft", name: "Craft Brown", icon: "📕" },
    { id: "mint", name: "Mint Green", icon: "📗" },
    { id: "sky-blue", name: "Sky Blue", icon: "💙" },
    { id: "lavender", name: "Lavender", icon: "💜" },
    { id: "blush", name: "Blush Pink", icon: "💗" },
    { id: "dark", name: "Dark Slate", icon: "📙" },
    { id: "custom", name: "Custom", icon: "✏️" },
  ];

  const colors = [
    "#f7f0df",
    "#fef5e7",
    "#c8e6c9",
    "#b3e5fc",
    "#b39ddb",
    "#f8bbd0",
    "#ffcc80",
    "#a1887f",
  ];

  const handleCreate = () => {
    if (!notebook.name.trim()) {
      alert("Please enter a notebook name");
      return;
    }
    try {
      saveNotebook(notebook);
      navigate("/");
    } catch (error) {
      alert("Error creating notebook. Please try again.");
      console.error(error);
    }
  };

  return (
    <div className="create-container">
      <div className="create-main">
        {/* Header */}
        <div className="create-header">
          <button className="back-link" onClick={() => navigate("/")}>
            ← Back
          </button>
          <h1 className="create-title">Create New Notebook</h1>
        </div>

        {/* Form Steps */}
        <form className="create-form" onSubmit={(e) => e.preventDefault()}>
          {/* Step 1: Notebook Name */}
          <div className="form-section">
            <h2 className="section-title">1. Notebook Name</h2>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. My Travel Journal"
              maxLength="50"
              value={notebook.name}
              onChange={(e) => setNotebook({ ...notebook, name: e.target.value })}
            />
            <div className="char-count">
              {notebook.name.length}/50
            </div>
          </div>

          {/* Step 2: Choose Cover */}
          <div className="form-section">
            <h2 className="section-title">2. Choose a cover</h2>
            <div className="covers-grid">
              {covers.map((cover) => (
                <button
                  key={cover.id}
                  className={`cover-option ${notebook.cover === cover.id ? "active" : ""}`}
                  onClick={() => setNotebook({ ...notebook, cover: cover.id })}
                  type="button"
                >
                  <div className="cover-preview">{cover.icon}</div>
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
              onClick={() => navigate("/")}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreate}
            >
              Create Notebook
            </button>
          </div>
        </form>
      </div>

      {/* Preview Panel */}
      <div className="create-preview">
        <div className="preview-header">Preview</div>
        <div className="notebook-preview" style={{ backgroundColor: notebook.color }}>
          <div className="notebook-binding" />
          <div className="notebook-binding" />
          <div className="notebook-binding" />
          <div className="notebook-title">{notebook.name || "Untitled"}</div>
          <div className="notebook-icon">📝</div>
        </div>

        <div className="preview-details">
          <h3>Notebook Details</h3>
          <div className="detail-row">
            <span className="detail-label">✏️ Name</span>
            <span className="detail-value">{notebook.name || "Untitled"}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">📖 Cover</span>
            <span className="detail-value">
              {covers.find((c) => c.id === notebook.cover)?.name || "Classic Paper"}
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
