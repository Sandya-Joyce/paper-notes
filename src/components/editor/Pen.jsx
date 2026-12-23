import { useState } from "react";
import { getEditorForSelection, notifyEditorInput } from "./editorUtils";

function Pen() {
  const [active, setActive] = useState(false);

  const colors = [
    "#302b25",
    "#C0392B",
    "#286090",
    "#6A4C93",
  ];

  const applyPen = (color) => {
    const selection = window.getSelection();
    const editor = getEditorForSelection();

    if (!editor) return;

    const selectionIsInEditor =
      selection?.anchorNode && editor.contains(selection.anchorNode);

    if (!selectionIsInEditor) {
      editor.focus();
      const range = editor.ownerDocument.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }

    document.execCommand("foreColor", false, color);
    notifyEditorInput(editor);
    setActive(false);
  };

  return (
    <div className="pen-wrapper">

      <button
        type="button"
        className="tool-button"
        title="Pen"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setActive(!active)}
      >
        ✏️
      </button>

      {active && (
        <div className="pen-colors">

          {colors.map((color) => (
            <button
              type="button"
              key={color}
              className="pen-color"
              style={{ backgroundColor: color }}
              onMouseDown={(e) => {
                e.preventDefault();
                applyPen(color);
              }}
            />
          ))}

        </div>
      )}

    </div>
  );
}

export default Pen;