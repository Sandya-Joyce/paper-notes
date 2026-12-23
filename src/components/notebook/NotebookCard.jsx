import { Link } from "react-router-dom";
import NotebookCover from "./NotebookCover";

function NotebookCard({ notebook, noteCount = notebook.count }) {
  const category = notebook.name.trim().toLowerCase();

  return (
    <Link
      to={`/notes?category=${encodeURIComponent(category)}`}
      className="notebook-card"
    >
      <NotebookCover
        cover={notebook.cover}
        color={notebook.color}
        size="card"
      />

      <div className="notebook-info">
        <h3>{notebook.name}</h3>

        <span>
          {noteCount} {noteCount === 1 ? "note" : "notes"}
        </span>
      </div>
      <span className="notebook-card-arrow" aria-hidden="true">→</span>
    </Link>
  );
}

export default NotebookCard;