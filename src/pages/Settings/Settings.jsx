import { useRef, useState } from "react";
import Header from "../../components/layout/Header";
import AppShell from "../../components/layout/AppShell";
import {
  PaperAlert,
  PaperModal,
} from "../../components/feedback/PaperFeedback";
import {
  getGoals,
  getNotebooks,
  getNotes,
  getPlannerItems,
  mergeBackupData,
  replaceBackupData,
} from "../../data/dataUtils";
import { isValidDateKey } from "../../data/plannerUtils";

const isValidId = (id) => Number.isSafeInteger(id) && id > 0;

const validateBackup = (backup) => {
  if (
    !backup ||
    backup.format !== "paper-notes-backup" ||
    ![1, 2].includes(backup.version) ||
    !Array.isArray(backup.notes) ||
    !Array.isArray(backup.notebooks) ||
    (backup.version === 2 &&
      (!Array.isArray(backup.plannerItems) || !Array.isArray(backup.goals)))
  ) {
    throw new Error("This file is not a supported PaperNotes backup.");
  }

  const noteIds = new Set();
  const notes = backup.notes.map((note) => {
    if (
      !note ||
      !isValidId(note.id) ||
      noteIds.has(note.id) ||
      typeof note.title !== "string" ||
      typeof note.content !== "string" ||
      typeof note.category !== "string" ||
      (note.journalDate != null &&
        note.journalDate !== "" &&
        !isValidDateKey(note.journalDate))
    ) {
      throw new Error("The backup contains an invalid note.");
    }
    noteIds.add(note.id);

    const tags = Array.isArray(note.tags)
      ? note.tags
      : typeof note.tag === "string"
        ? [note.tag]
        : [];
    if (!tags.every((tag) => typeof tag === "string")) {
      throw new Error("The backup contains invalid note tags.");
    }

    return {
      id: note.id,
      title: note.title,
      content: note.content,
      date: typeof note.date === "string" ? note.date : "",
      category: note.category,
      tags,
      color: typeof note.color === "string" ? note.color : "yellow",
      favorite: note.favorite === true,
      pinned: note.pinned === true,
      ...(isValidDateKey(note.journalDate)
        ? { journalDate: note.journalDate }
        : {}),
      ...(typeof note.createdAt === "string"
        ? { createdAt: note.createdAt }
        : {}),
      ...(typeof note.updatedAt === "string"
        ? { updatedAt: note.updatedAt }
        : {}),
    };
  });

  const notebookIds = new Set();
  const notebooks = backup.notebooks.map((notebook) => {
    if (
      !notebook ||
      !isValidId(notebook.id) ||
      notebookIds.has(notebook.id) ||
      typeof notebook.name !== "string" ||
      typeof notebook.color !== "string"
    ) {
      throw new Error("The backup contains an invalid notebook.");
    }
    notebookIds.add(notebook.id);

    return {
      id: notebook.id,
      name: notebook.name,
      cover: typeof notebook.cover === "string" ? notebook.cover : "classic-paper",
      color: notebook.color,
      folder: typeof notebook.folder === "string" ? notebook.folder : "No folder",
      count:
        Number.isSafeInteger(notebook.count) && notebook.count >= 0
          ? notebook.count
          : 0,
      ...(typeof notebook.createdAt === "string"
        ? { createdAt: notebook.createdAt }
        : {}),
      ...(typeof notebook.updatedAt === "string"
        ? { updatedAt: notebook.updatedAt }
        : {}),
    };
  });

  const plannerItemIds = new Set();
  const plannerItems =
    backup.version === 1
      ? []
      : backup.plannerItems.map((item) => {
          if (
            !item ||
            !isValidId(item.id) ||
            plannerItemIds.has(item.id) ||
            typeof item.title !== "string" ||
            !item.title.trim() ||
            !isValidDateKey(item.date)
          ) {
            throw new Error("The backup contains an invalid planner entry.");
          }
          plannerItemIds.add(item.id);

          return {
            id: item.id,
            title: item.title.trim().slice(0, 120),
            description:
              typeof item.description === "string"
                ? item.description.slice(0, 2000)
                : "",
            date: item.date,
            kind: item.kind === "event" ? "event" : "task",
            time:
              typeof item.time === "string" &&
              /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(item.time)
                ? item.time
                : "",
            completed: item.completed === true,
            noteId:
              isValidId(item.noteId) && noteIds.has(item.noteId)
                ? item.noteId
                : null,
            notebookId:
              isValidId(item.notebookId) && notebookIds.has(item.notebookId)
                ? item.notebookId
                : null,
            ...(typeof item.createdAt === "string"
              ? { createdAt: item.createdAt }
              : {}),
          };
        });
  const goalIds = new Set();
  const goals =
    backup.version === 1
      ? []
      : backup.goals.map((goal) => {
          if (
            !goal ||
            !isValidId(goal.id) ||
            goalIds.has(goal.id) ||
            typeof goal.title !== "string" ||
            !goal.title.trim() ||
            (goal.targetDate != null &&
              goal.targetDate !== "" &&
              !isValidDateKey(goal.targetDate))
          ) {
            throw new Error("The backup contains an invalid goal.");
          }
          goalIds.add(goal.id);

          return {
            id: goal.id,
            title: goal.title.trim().slice(0, 120),
            description:
              typeof goal.description === "string"
                ? goal.description.slice(0, 2000)
                : "",
            targetDate: isValidDateKey(goal.targetDate)
              ? goal.targetDate
              : null,
            completed: goal.completed === true,
            notebookId:
              isValidId(goal.notebookId) && notebookIds.has(goal.notebookId)
                ? goal.notebookId
                : null,
            ...(typeof goal.createdAt === "string"
              ? { createdAt: goal.createdAt }
              : {}),
          };
        });

  return { notes, notebooks, plannerItems, goals };
};

function Settings() {
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [backupPreview, setBackupPreview] = useState(null);
  const [restoreMode, setRestoreMode] = useState("merge");
  const [replaceConfirmation, setReplaceConfirmation] = useState(false);
  const backupInputRef = useRef(null);

  const downloadBackup = () => {
    try {
      const backup = {
        format: "paper-notes-backup",
        version: 2,
        exportedAt: new Date().toISOString(),
        notes: getNotes(),
        notebooks: getNotebooks(),
        plannerItems: getPlannerItems(),
        goals: getGoals(),
      };
      const file = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `paper-notes-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSuccessMessage("Your backup download has started.");
      setErrorMessage("");
    } catch (error) {
      console.error("Error creating backup:", error);
      setSuccessMessage("");
      setErrorMessage("Could not create a backup. Please try again.");
    }
  };

  const selectBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setBackupPreview(null);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const backup = validateBackup(JSON.parse(await file.text()));
      setBackupPreview({ ...backup, fileName: file.name });
    } catch (error) {
      console.error("Error reading backup:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not read this backup file.",
      );
    }
  };

  const restoreBackup = () => {
    if (!backupPreview) return;

    try {
      if (restoreMode === "replace") {
        replaceBackupData(backupPreview);
        setSuccessMessage(
          "Your notes, notebooks, planner entries, and goals were restored.",
        );
      } else {
        const result = mergeBackupData(backupPreview);
        setSuccessMessage(
          `Added ${result.notesAdded} notes, ${result.notebooksAdded} notebooks, ${result.plannerItemsAdded} planner items, and ${result.goalsAdded} goals.`,
        );
      }
      setErrorMessage("");
      setBackupPreview(null);
      if (backupInputRef.current) backupInputRef.current.value = "";
    } catch (error) {
      console.error("Error restoring backup:", error);
      setSuccessMessage("");
      setErrorMessage(
        "Could not restore this backup. Check your available browser storage before retrying.",
      );
    }
  };

  const handleRestore = () => {
    if (!backupPreview) return;
    if (restoreMode === "replace") {
      setReplaceConfirmation(true);
      return;
    }
    restoreBackup();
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
        <PaperAlert
          variant="danger"
          message={errorMessage}
          onDismiss={() => setErrorMessage("")}
        />

        <section className="notes-page-container">
          <div className="notes-header">
            <div>
              <span className="small-label">APP PREFERENCES</span>
              <h2>Settings</h2>
              <p>Manage and back up your PaperNotes data.</p>
            </div>
          </div>

          <article className="paper-widget">
            <h3>Data backup</h3>
            <p>
              Download a JSON copy of your notes, notebooks, planner entries,
              and goals. Keep it somewhere safe so you can restore your data if
              this browser is cleared.
            </p>
            <button type="button" className="write-btn" onClick={downloadBackup}>
              Download backup
            </button>
          </article>

          <article className="paper-widget settings-restore">
            <h3>Restore backup</h3>
            <p>
              Choose a PaperNotes JSON backup to preview it before restoring.
              Merge keeps existing data; replace overwrites it. Version 1
              backups remain supported.
            </p>
            <input
              ref={backupInputRef}
              type="file"
              className="form-input input-block"
              accept=".json,application/json"
              aria-label="Choose a PaperNotes backup"
              onChange={selectBackup}
            />

            {backupPreview && (
              <div className="backup-preview">
                <p role="status">
                  <strong>{backupPreview.fileName}</strong> contains{" "}
                  {backupPreview.notes.length} notes and{" "}
                  {backupPreview.notebooks.length} notebooks,{" "}
                  {backupPreview.plannerItems.length} planner items, and{" "}
                  {backupPreview.goals.length} goals.
                </p>
                <fieldset className="backup-restore-mode">
                  <legend>Restore method</legend>
                  <label>
                    <input
                      type="radio"
                      name="restore-mode"
                      value="merge"
                      checked={restoreMode === "merge"}
                      onChange={() => setRestoreMode("merge")}
                    />
                    Merge with current data
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="restore-mode"
                      value="replace"
                      checked={restoreMode === "replace"}
                      onChange={() => setRestoreMode("replace")}
                    />
                    Replace all current data
                  </label>
                </fieldset>
                <button
                  type="button"
                  className="write-btn"
                  onClick={handleRestore}
                >
                  {restoreMode === "replace"
                    ? "Replace with backup"
                    : "Merge backup"}
                </button>
              </div>
            )}
          </article>
        </section>
      </main>
      <PaperModal
        title="Replace all data?"
        message={
          replaceConfirmation
            ? "This will overwrite all current notes, notebooks, planner entries, and goals with the contents of this backup. This cannot be undone."
            : ""
        }
        onClose={() => setReplaceConfirmation(false)}
        onConfirm={() => {
          setReplaceConfirmation(false);
          restoreBackup();
        }}
        confirmLabel="Replace all data"
      />
    </AppShell>
  );
}

export default Settings;
