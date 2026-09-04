import { useNavigate } from "react-router-dom";

function NoteHeader() {
  const navigate = useNavigate();

  return (
    <header className="note-header">

      <button
        className="back-btn"
        onClick={() => navigate("/")}
      >
        ← Back to Notes
      </button>

      <div className="note-header-actions">

        <span className="autosave">
          ✓ Saved
        </span>

        <button className="icon-btn">
          ⭐
        </button>

        <button className="save-btn">
          Save Note
        </button>

        <button className="icon-btn">
          •••
        </button>

      </div>

    </header>
  );
}

export default NoteHeader;