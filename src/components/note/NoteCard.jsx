function NoteCard({ note }) {
  return (
    <article className={`note-card ${note.color}`}>

      {note.color === "yellow" && (
        <div className="pin">📌</div>
      )}

      <span className="note-date">
        {note.date} · {note.category}
      </span>

      <h3>{note.title}</h3>

      <p>{note.content}</p>

      <div className="note-footer">
        <span>{note.tag}</span>

        <button>•••</button>
      </div>

    </article>
  );
}

export default NoteCard; 