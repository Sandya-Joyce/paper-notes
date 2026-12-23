import { useEffect, useRef } from "react";
import { Pencil, Settings2, Trash2, Type } from "lucide-react";

function NotebookActionsMenu({
  notebook,
  open,
  onOpenChange,
  onRename,
  onEdit,
  onDelete,
  className = "",
  variant = "card",
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (event.target instanceof Element && !menuRef.current?.contains(event.target)) {
        onOpenChange(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, onOpenChange]);

  const action = (callback) => {
    onOpenChange(false);
    callback(notebook);
  };

  return (
    <div className={`notebook-cover-menu ${className}`.trim()} ref={menuRef}>
      <button
        type="button"
        className={`notebook-cover-menu-trigger ${variant === "page" ? "notebook-page-menu-trigger" : ""}`}
        aria-label={`Manage ${notebook.name} notebook`}
        title="Notebook settings"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
      >
        <Settings2 size={17} aria-hidden="true" />
      </button>
      {open && (
        <div className="notebook-cover-menu-items" role="menu">
          <button type="button" role="menuitem" onClick={() => action(onRename)}>
            <span className="notebook-menu-item-content">
              <Type size={15} aria-hidden="true" />
              <span>Rename</span>
            </span>
          </button>
          <button type="button" role="menuitem" onClick={() => action(onEdit)}>
            <span className="notebook-menu-item-content">
              <Pencil size={15} aria-hidden="true" />
              <span>Edit details</span>
            </span>
          </button>
          <button
            type="button"
            className="notebook-menu-delete"
            role="menuitem"
            onClick={() => action(onDelete)}
          >
            <span className="notebook-menu-item-content">
              <Trash2 size={15} aria-hidden="true" />
              <span>Delete</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export default NotebookActionsMenu;
