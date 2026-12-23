import { getEditorForSelection, notifyEditorInput } from "./editorUtils";

function Eraser() {
  const clearFormatting = () => {
    const editor = getEditorForSelection();
    if (!editor || !window.getSelection()?.toString().trim()) return;

    document.execCommand("removeFormat", false, null);
    notifyEditorInput(editor);
  };

  return (
    <button
      type="button"
      className="tool-button"
      title="Eraser - Remove formatting"
      onMouseDown={(e) => {
        e.preventDefault();
        clearFormatting();
      }}
    >
      🧽
    </button>
  );
}

export default Eraser;
