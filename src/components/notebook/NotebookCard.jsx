function NotebookCard({ notebook }) {
  return (
    <div className="notebook-card">

      <div
        className={`notebook-cover ${notebook.color}`}
      >
        📓
      </div>

      <div className="notebook-info">
        <h3>{notebook.name}</h3>

        <span>
          {notebook.count} notes
        </span>
      </div>

      <button className="notebook-menu">
        •••
      </button>

    </div>
  );
}

export default NotebookCard;