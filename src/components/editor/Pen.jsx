import { useState } from "react";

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

    if (!selection || selection.rangeCount === 0) {
      return;
    }

    if (selection.toString().trim() === "") {
      return;
    }

    const range = selection.getRangeAt(0);

    const span = document.createElement("span");

    span.style.color = color;

    try {
      range.surroundContents(span);
      selection.removeAllRanges();
    } catch {
      console.log(
        "Select text inside the same text block."
      );
    }

    setActive(false);
  };

  return (
    <div className="pen-wrapper">

      <button
        className="tool-button"
        title="Pen"
        onClick={() => setActive(!active)}
      >
        ✏️
      </button>

      {active && (
        <div className="pen-colors">

          {colors.map((color) => (
            <button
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