import { useState } from "react";
import NoteHeader from "../../components/note/NoteHeader";
import NoteToolbar from "../../components/note/NoteToolbar";
import TextEditor from "../../components/editor/TextEditor";

function NotePage() {
  const [note, setNote] = useState({
    title: "Untitled Note",
    content: "",
    color: "yellow",
  });

  return (
    <div className="note-page">
      <NoteHeader />
      
      <div className="note-container">
        <NoteToolbar />
        
        <div className="note-editor-section">
          <input
            type="text"
            className="note-title-input"
            value={note.title}
            onChange={(e) => setNote({ ...note, title: e.target.value })}
            placeholder="Note title..."
          />
          
          <TextEditor />
        </div>
      </div>
    </div>
  );
}

export default NotePage;