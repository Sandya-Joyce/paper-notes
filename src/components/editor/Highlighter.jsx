import { useState } from "react";

function Highlighter() {
  const [showColors, setShowColors] = useState(false);

  const colors = [
    "#FFF176",
    "#FFCC80",
    "#F8BBD0",
    "#B3E5FC",
    "#C8E6C9",
  ];

  const highlightText = (color) => {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
      setShowColors(false);
      return;
    }

    const range = selection.getRangeAt(0);

    if (range.collapsed) {
      return;
    }

    const span = document.createElement("span");
    span.className = "custom-highlight";
    span.style.backgroundColor = color;

    try {
      range.surroundContents(span);

      const textNode = document.createTextNode("\u00A0");

      span.parentNode.insertBefore(
        textNode,
        span.nextSibling
      );

      const newRange = document.createRange();

      newRange.setStart(textNode, 1);
      newRange.collapse(true);

      selection.removeAllRanges();
      selection.addRange(newRange);
    } catch (error) {
      console.error(error);
    }

    setShowColors(false);
  };

  const removeHighlight = () => {
    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
      return;
    }

    let node = selection.anchorNode;

    if (node?.nodeType === Node.TEXT_NODE) {
      node = node.parentNode;
    }

    const highlight = node?.closest(".custom-highlight");

    if (!highlight) {
      return;
    }

    const parent = highlight.parentNode;

    while (highlight.firstChild) {
      parent.insertBefore(
        highlight.firstChild,
        highlight
      );
    }

    parent.removeChild(highlight);
  };

  return (
    <div className="highlighter-wrapper">
      <button
        className="tool-button"
        title="Highlight"
        onClick={() => setShowColors(!showColors)}
      >
        🖍️
      </button>

      <button
        className="tool-button"
        title="Remove Highlight"
        onClick={removeHighlight}
      >
        ❌
      </button>

      {showColors && (
        <div className="highlight-colors">
          {colors.map((color) => (
            <button
              key={color}
              className="highlight-color"
              style={{ backgroundColor: color }}
              onMouseDown={(e) => {
                e.preventDefault();
                highlightText(color);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Highlighter;
