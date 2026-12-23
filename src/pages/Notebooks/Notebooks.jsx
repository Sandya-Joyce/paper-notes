import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PaperAlert, PaperModal } from "../../components/feedback/PaperFeedback";
import AppShell from "../../components/layout/AppShell";
import Header from "../../components/layout/Header";
import NotebookActionsMenu from "../../components/notebook/NotebookActionsMenu";
import NotebookCover from "../../components/notebook/NotebookCover";
import {
  deleteNotebook,
  getNotebooks,
  getNotes,
  updateNotebook,
} from "../../data/dataUtils";

function Notebooks() {
  const navigate = useNavigate();
  const [notebooks] = useState(getNotebooks);
  const [notes, setNotes] = useState(getNotes);
  const [currentNotebooks, setCurrentNotebooks] = useState(notebooks);
  const [notebookToDelete, setNotebookToDelete] = useState(null);
  const [notebookToRename, setNotebookToRename] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState("");
  const [openNotebookActions, setOpenNotebookActions] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const saveNotebookName = (event) => {
    event.preventDefault();
    const name = renameValue.trim();
    if (!name) {
      setRenameError("Enter a notebook name.");
      return;
    }

    try {
      updateNotebook(notebookToRename.id, { name });
      setCurrentNotebooks(getNotebooks());
      setNotes(getNotes());
      setNotebookToRename(null);
      setRenameError("");
    } catch (error) {
      console.error("Could not rename notebook.", error);
      setRenameError("Could not rename this notebook. Please try again.");
    }
  };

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
                  <article
                    className={`notebook-list-item ${openNotebookActions === notebook.id ? "is-managing" : ""}`}
                    key={notebook.id}
                  >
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
                    <NotebookActionsMenu
                      notebook={notebook}
                      open={openNotebookActions === notebook.id}
                      onOpenChange={(open) =>
                        setOpenNotebookActions(open ? notebook.id : null)
                      }
                      onRename={(target) => {
                        setRenameValue(target.name);
                        setRenameError("");
                        setNotebookToRename(target);
                      }}
                      onEdit={(target) => navigate(`/notebooks/create?id=${target.id}`)}
                      onDelete={setNotebookToDelete}
                    />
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
      {notebookToRename && (
        <div
          className="notebook-rename-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setNotebookToRename(null);
              setRenameError("");
            }
          }}
        >
          <form
            className="notebook-rename-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notebook-rename-title"
            onSubmit={saveNotebookName}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setNotebookToRename(null);
                setRenameError("");
              }
            }}
          >
            <span className="small-label">NOTEBOOK SETTINGS</span>
            <h2 id="notebook-rename-title">Rename notebook</h2>
            <label htmlFor="notebook-rename-input">Notebook name</label>
            <input
              id="notebook-rename-input"
              autoFocus
              maxLength={50}
              value={renameValue}
              onChange={(event) => {
                setRenameValue(event.target.value);
                setRenameError("");
              }}
            />
            {renameError && <p className="notebook-rename-error">{renameError}</p>}
            <div className="notebook-rename-actions">
              <button
                type="button"
                onClick={() => {
                  setNotebookToRename(null);
                  setRenameError("");
                }}
              >
                Cancel
              </button>
              <button type="submit">Save name</button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}

export default Notebooks;
