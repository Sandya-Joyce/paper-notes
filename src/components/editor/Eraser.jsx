function Eraser() {
  const clearFormatting = () => {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
      return;
    }

    if (selection.toString().trim() === "") {
      return;
    }

    const range = selection.getRangeAt(0);

    if (range.commonAncestorContainer.parentNode) {
      const parent = range.commonAncestorContainer.parentNode;
      
      while (
        parent.firstChild &&
        parent.firstChild.nodeType === 1
      ) {
        const child = parent.firstChild;
        while (child.firstChild) {
          parent.insertBefore(child.firstChild, child);
        }
        parent.removeChild(child);
      }
    }

    selection.removeAllRanges();
  };

  return (
    <button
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
