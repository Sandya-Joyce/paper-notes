import Highlighter from "../editor/Highlighter";
import Pen from "../editor/Pen";

function NoteToolbar() {
  const formatText = (command) => {
    document.execCommand(command, false, null);
  };

  return (
    <div className="note-toolbar">

      {/* Text formatting */}
      <div className="toolbar-group">

        <button
          title="Bold"
          onMouseDown={(e) => {
            e.preventDefault();
            formatText("bold");
          }}
        >
          <strong>B</strong>
        </button>

        <button
          title="Italic"
          onMouseDown={(e) => {
            e.preventDefault();
            formatText("italic");
          }}
        >
          <em>I</em>
        </button>

        <button
          title="Underline"
          onMouseDown={(e) => {
            e.preventDefault();
            formatText("underline");
          }}
        >
          <u>U</u>
        </button>

        <button
          title="Strikethrough"
          onMouseDown={(e) => {
            e.preventDefault();
            formatText("strikeThrough");
          }}
        >
          <s>S</s>
        </button>

      </div>

      <div className="toolbar-divider" />

      {/* Drawing tools */}
      <div className="toolbar-group">

        <Highlighter />

         <Pen />

        <button
          className="tool-button"
          title="Eraser"
        >
          🧽
        </button>

      </div>

      <div className="toolbar-divider" />

      {/* Lists */}
      <div className="toolbar-group">

        <button
          title="Bullet list"
          onMouseDown={(e) => {
            e.preventDefault();
            formatText("insertUnorderedList");
          }}
        >
          •≡
        </button>

        <button
          title="Numbered list"
          onMouseDown={(e) => {
            e.preventDefault();
            formatText("insertOrderedList");
          }}
        >
          1≡
        </button>

        <button
  title="Quote"
  onMouseDown={(e) => {
    e.preventDefault();
    document.execCommand(
      "formatBlock",
      false,
      "blockquote"
    );
  }}
>
  “
</button>

      </div>

    </div>
  );
}

export default NoteToolbar;