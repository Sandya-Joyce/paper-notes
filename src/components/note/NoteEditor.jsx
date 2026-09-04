import TextEditor from "../editor/TextEditor";
import NoteToolbar from "./NoteToolbar";

function NoteEditor({ note, setNote }) {
  return (
    <div className="note-editor">
      <input
        type="text"
        className="note-title-input"
        value={note.title}
        onChange={(e) => setNote({ ...note, title: e.target.value })}
        placeholder="Note title..."
      />
      
      <NoteToolbar />
      <TextEditor />
    </div>
  );
}

export default NoteEditor;