import { useEffect, useRef } from "react";
import { useState } from "react";
import { EDITOR_FONTS, getProfile } from "../../data/profile";

function TextEditor({ value, onChange, className = "" }) {
  const editorRef = useRef(null);
  const [editorFont, setEditorFont] = useState(() => getProfile().preferences.editorFont);

  useEffect(() => {
    const syncEditorFont = () => setEditorFont(getProfile().preferences.editorFont);
    window.addEventListener("papernotes-profile-updated", syncEditorFont);
    return () => window.removeEventListener("papernotes-profile-updated", syncEditorFont);
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;

    const newValue = value || "";

    if (editorRef.current.innerHTML !== newValue) {
      editorRef.current.innerHTML = newValue;
    }
  }, [value]);

  const handleKeyDown = (event) => {
    // Ignore shortcuts
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey && event.key.length > 1
    ) {
      return;
    }

    // Only handle typing characters and space
    if (
      event.key.length !== 1 &&
      event.key !== " "
    ) {
      return;
    }

    const selection = window.getSelection();

    if (!selection || selection.rangeCount === 0) {
      return;
    }

    const range = selection.getRangeAt(0);

    if (!range.collapsed) {
      return;
    }

    let node = range.startContainer;

    if (node.nodeType !== Node.TEXT_NODE) {
      return;
    }

    const highlight = node.parentElement?.closest(
      ".custom-highlight"
    );

    if (!highlight) {
      return;
    }

    // Only trigger when cursor is at end of highlight text
    if (range.startOffset !== node.textContent.length) {
      return;
    }

    event.preventDefault();

    const char =
      event.key === " " ? "\u00A0" : event.key;

    const textNode = document.createTextNode(char);

    highlight.parentNode.insertBefore(
      textNode,
      highlight.nextSibling
    );

    const newRange = document.createRange();

    newRange.setStart(textNode, textNode.length);
    newRange.collapse(true);

    selection.removeAllRanges();
    selection.addRange(newRange);

    // Update parent state
    setTimeout(() => {
      onChange?.(editorRef.current.innerHTML);
    }, 0);
  };

  const handleInput = (event) => {
    onChange?.(event.currentTarget.innerHTML);
  };

  return (
    <div
      ref={editorRef}
      className={`text-editor ${className}`.trim()}
      contentEditable
      suppressContentEditableWarning
      data-placeholder="Start writing here..."
      style={{ fontFamily: EDITOR_FONTS.find((font) => font.id === editorFont)?.stack }}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
    />
  );
}

export default TextEditor;
