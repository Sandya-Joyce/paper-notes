import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { deleteNote, saveNote, updateNote } from "../../data/dataUtils";
import { PaperModal } from "../feedback/PaperFeedback";
import { getNotebookCover } from "../../data/notebookCovers";
import noteColors from "./noteColors";
import RichText from "./RichText";

const NOTE_CARD_MENU_OPEN_EVENT = "paper-notes:note-card-menu-open";

function NoteCard({
  note,
  notebookCover,
  onClick,
  onNoteChange,
  onNoteDelete,
  onNoteDuplicate,
}) {
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const [colorsOpen, setColorsOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [menuPosition, setMenuPosition] = useState(null);
  const menuTriggerRef = useRef(null);
  const menuRef = useRef(null);
  const themedColor = ["yellow", "blue", "pink"].includes(note.color);
  const notebookPaperClass = `notebook-paper--${getNotebookCover(notebookCover).id}`;
  const tags = Array.isArray(note.tags)
    ? note.tags
    : note.tag
      ? [note.tag]
      : [];

  useEffect(() => {
    const closeOtherMenu = (event) => {
      if (event.detail === menuId) return;
      setMenuOpen(false);
      setColorsOpen(false);
    };

    window.addEventListener(NOTE_CARD_MENU_OPEN_EVENT, closeOtherMenu);
    return () =>
      window.removeEventListener(NOTE_CARD_MENU_OPEN_EVENT, closeOtherMenu);
  }, [menuId]);

  useLayoutEffect(() => {
    if (!menuOpen) {
      setMenuPosition(null);
      return;
    }

    const positionMenu = () => {
      const trigger = menuTriggerRef.current;
      const menu = menuRef.current;
      const container = menu?.parentElement;
      if (!trigger || !menu || !container) return;

      const triggerRect = trigger.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      if (
        triggerRect.bottom < 12 ||
        triggerRect.top > window.innerHeight - 12
      ) {
        setMenuOpen(false);
        return;
      }

      const margin = 12;
      const gap = 8;
      const availableAbove = Math.max(0, triggerRect.top - gap - margin);
      const availableBelow = Math.max(
        0,
        window.innerHeight - triggerRect.bottom - gap - margin,
      );
      const menuStyle = window.getComputedStyle(menu);
      const menuBorders =
        parseFloat(menuStyle.borderTopWidth) +
        parseFloat(menuStyle.borderBottomWidth);
      const menuHeight = Math.max(
        menuRect.height,
        menu.scrollHeight + menuBorders,
      );
      const opensAbove =
        menuHeight <= availableAbove || availableAbove >= availableBelow;
      const availableHeight = opensAbove ? availableAbove : availableBelow;
      const left = Math.max(
        margin,
        Math.min(
          triggerRect.right - menuRect.width,
          window.innerWidth - menuRect.width - margin,
        ),
      );
      const top = opensAbove
        ? triggerRect.top - gap - Math.min(menuHeight, availableHeight)
        : triggerRect.bottom + gap;

      setMenuPosition({
        left: left - containerRect.left,
        top: top - containerRect.top,
        maxHeight: `${availableHeight}px`,
      });
    };

    positionMenu();
    window.addEventListener("resize", positionMenu);
    window.addEventListener("scroll", positionMenu, true);
    return () => {
      window.removeEventListener("resize", positionMenu);
      window.removeEventListener("scroll", positionMenu, true);
    };
  }, [menuOpen, colorsOpen]);

  const updateNoteField = (changes) => {
    try {
      const updatedNote = updateNote(note.id, { ...note, ...changes });
      if (!updatedNote) throw new Error("Note not found");
      onNoteChange?.(updatedNote);
      setMenuOpen(false);
      setColorsOpen(false);
    } catch (error) {
      console.error("Error updating note:", error);
      setErrorMessage("Could not update this note. Please try again.");
    }
  };

  const duplicateCurrentNote = () => {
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
      onNoteDuplicate?.(duplicate);
      setMenuOpen(false);
    } catch (error) {
      console.error("Error duplicating note:", error);
      setErrorMessage("Could not duplicate this note. Please try again.");
    }
  };

  const confirmDelete = () => {
    try {
      deleteNote(note.id);
      onNoteDelete?.(note.id);
      setDeleteConfirmation(false);
      setMenuOpen(false);
    } catch (error) {
      console.error("Error deleting note:", error);
      setDeleteConfirmation(false);
      setErrorMessage("Could not delete this note. Please try again.");
    }
  };

  return (
    <article
      className={`note-card ${notebookPaperClass} ${themedColor ? note.color : ""} ${
        menuOpen ? "note-card-menu-open" : ""
      }`}
      style={
        themedColor
          ? undefined
          : { backgroundColor: noteColors[note.color] || noteColors.yellow }
      }
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
      role={onClick ? "link" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >

      {(note.pinned || note.favorite) && (
        <div className="note-card-indicators">
          {note.pinned && (
            <span role="img" aria-label="Pinned note">
              📌
            </span>
          )}
          {note.favorite && (
            <span role="img" aria-label="Favorite note">
              ⭐
            </span>
          )}
        </div>
      )}

      <span className="note-date">
        {note.date} · {note.category}
      </span>

      <h3>{note.title}</h3>

      <RichText className="note-card-content" html={note.content} />

      <div className="note-footer">
        <span>{tags.map((tag) => tag.startsWith("#") ? tag : `#${tag}`).join(" ")}</span>

        <div className="note-actions" onClick={(event) => event.stopPropagation()}>
          <button
            type="button"
            className="note-menu-trigger"
            ref={menuTriggerRef}
            aria-label={`Actions for ${note.title || "note"}`}
            aria-expanded={menuOpen}
            onClick={() => {
              if (!menuOpen) {
                window.dispatchEvent(
                  new CustomEvent(NOTE_CARD_MENU_OPEN_EVENT, {
                    detail: menuId,
                  }),
                );
              }
              setMenuOpen((open) => !open);
              setColorsOpen(false);
            }}
          >
            •••
          </button>
          {menuOpen && (
            <div
              className="note-action-menu"
              role="menu"
              ref={menuRef}
              style={
                menuPosition
                  ? {
                      left: `${menuPosition.left}px`,
                      top: `${menuPosition.top}px`,
                      right: "auto",
                      bottom: "auto",
                      maxHeight: menuPosition.maxHeight,
                    }
                  : undefined
              }
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onClick?.();
                }}
              >
                Edit
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  updateNoteField({ favorite: !note.favorite })
                }
              >
                {note.favorite ? "Remove favorite" : "Add to favorites"}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => updateNoteField({ pinned: !note.pinned })}
              >
                {note.pinned ? "Unpin note" : "Pin to top"}
              </button>
              <button
                type="button"
                role="menuitem"
                aria-expanded={colorsOpen}
                onClick={() => setColorsOpen((open) => !open)}
              >
                Change color
              </button>
              {colorsOpen && (
                <div className="note-color-options" role="group" aria-label="Choose note color">
                  {Object.entries(noteColors).map(([color, hex]) => (
                    <button
                      key={color}
                      type="button"
                      className={`note-color-option ${note.color === color ? "active" : ""}`}
                      style={{ backgroundColor: hex }}
                      title={color}
                      aria-label={`Set color to ${color}`}
                      onClick={() => updateNoteField({ color })}
                    />
                  ))}
                </div>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={duplicateCurrentNote}
              >
                Duplicate
              </button>
              <button
                type="button"
                role="menuitem"
                className="note-action-delete"
                onClick={() => {
                  setDeleteConfirmation(true);
                  setMenuOpen(false);
                }}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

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
      <PaperModal
        title="Note action failed"
        message={errorMessage}
        onClose={() => setErrorMessage("")}
      />
    </article>
  );
}

export default NoteCard; 