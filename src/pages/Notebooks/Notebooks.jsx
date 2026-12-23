import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PaperAlert, PaperModal } from "../../components/feedback/PaperFeedback";
import AppShell from "../../components/layout/AppShell";
import Header from "../../components/layout/Header";
import NotebookCover from "../../components/notebook/NotebookCover";
import { deleteNotebook, getNotebooks, getNotes } from "../../data/dataUtils";

function Notebooks() {
  const navigate = useNavigate();
  const [notebooks] = useState(getNotebooks);
  const [notes] = useState(getNotes);
  const [currentNotebooks, setCurrentNotebooks] = useState(notebooks);
  const [notebookToDelete, setNotebookToDelete] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const confirmDelete = () => {
    if (!notebookToDelete) return;
    try {
      deleteNotebook(notebookToDelete.id);
      setCurrentNotebooks(getNotebooks());
      setErrorMessage("");
    } catch (error) {
      console.error("Could not delete notebook.", error);
      setErrorMessage("Could not delete this notebook. Please try again.");
    }
    setNotebookToDelete(null);
  };

  return (
    <AppShell>
      <main className="main">
        <Header showNewNote={false} />
        <PaperAlert
          variant="danger"
          message={errorMessage}
          onDismiss={() => setErrorMessage("")}
        />

        <section className="notes-page-container">
          <div className="notes-header">
            <div>
              <span className="small-label">YOUR COLLECTIONS</span>
              <h2>All Notebooks</h2>
              <p>
                {currentNotebooks.length} notebook
                {currentNotebooks.length !== 1 ? "s" : ""}
              </p>
            </div>
            <button
              type="button"
              className="write-btn"
              onClick={() => navigate("/notebooks/create")}
            >
              ＋ New Notebook
            </button>
          </div>

          {currentNotebooks.length ? (
            <div className="notebooks-grid">
              {currentNotebooks.map((notebook) => {
                const category = notebook.name.trim().toLowerCase();
                const noteCount = notes.filter(
                  (note) => note.category?.trim().toLowerCase() === category,
                ).length;

                return (
                  <article className="notebook-list-item" key={notebook.id}>
                    <button
                      type="button"
                      className="notebook-card"
                      aria-label={`Open ${notebook.name}, ${noteCount} notes`}
                      onClick={() =>
                        navigate(
                          `/notes?category=${encodeURIComponent(category)}`,
                        )
                      }
                    >
                      <NotebookCover
                        cover={notebook.cover}
                        color={notebook.color}
                        size="card"
                      />
                      <span className="notebook-info">
                        <h3>{notebook.name}</h3>
                        <span>
                          {noteCount} note{noteCount !== 1 ? "s" : ""}
                        </span>
                      </span>
                      <span className="notebook-card-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                    <div className="notebook-card-actions">
                      <button
                        type="button"
                        aria-label={`Edit ${notebook.name}`}
                        onClick={() =>
                          navigate(`/notebooks/create?id=${notebook.id}`)
                        }
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="notebook-delete-action"
                        aria-label={`Delete ${notebook.name}`}
                        onClick={() => setNotebookToDelete(notebook)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-title">No notebooks yet</p>
              <p className="empty-subtitle">
                Create a notebook to organize your notes.
              </p>
            </div>
          )}
        </section>
      </main>
      <PaperModal
        title="Delete this notebook?"
        message={
          notebookToDelete
            ? `“${notebookToDelete.name}” will be removed. Its notes and planner entries will remain.`
            : ""
        }
        onClose={() => setNotebookToDelete(null)}
        onConfirm={confirmDelete}
        confirmLabel="Delete notebook"
      />
    </AppShell>
  );
}

export default Notebooks;
