import { lazy, Suspense, useRef, useState } from "react";
import Highlighter from "../editor/Highlighter";
import Pen from "../editor/Pen";
import Eraser from "../editor/Eraser";
import GiphyStickerPicker from "../editor/GiphyStickerPicker";
import PlannerStickerPicker from "../editor/PlannerStickerPicker";
import {
  getEditorForNode,
  getEditorForSelection,
  notifyEditorInput,
} from "../editor/editorUtils";
import { getSafeGiphyEmbedUrl } from "../../data/giphyUtils";
import {
  getSafeLocalImageDataUrl,
  isSupportedLocalImageType,
  MAX_LOCAL_IMAGE_FILE_SIZE,
} from "../../data/localImageUtils";
import { getSafePlannerStickerSrc } from "../../data/plannerStickerUtils";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

function NoteToolbar() {
  const [activeJournalPicker, setActiveJournalPicker] = useState(null);
  const [stickerMode, setStickerMode] = useState("planner");
  const [fontFamily, setFontFamily] = useState("");
  const savedSelection = useRef(null);
  const imageInput = useRef(null);
  const [imageError, setImageError] = useState("");

  const focusEditorAtEnd = (editor) => {
    const selection = window.getSelection();
    const selectionIsInEditor =
      selection?.anchorNode && editor.contains(selection.anchorNode);

    if (selectionIsInEditor) return;

    editor.focus();
    const range = editor.ownerDocument.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const formatText = (command, value = null) => {
    const editor = getEditorForSelection();
    if (!editor) return;

    focusEditorAtEnd(editor);
    document.execCommand(command, false, value);
    notifyEditorInput(editor);
  };

  const insertContent = (command, content) => {
    const savedRange = savedSelection.current;
    const editor =
      getEditorForNode(savedRange?.commonAncestorContainer) ??
      getEditorForSelection();
    if (!editor) return;

    if (
      savedRange &&
      editor.contains(savedRange.commonAncestorContainer)
    ) {
      editor.focus();
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(savedRange);
    } else {
      focusEditorAtEnd(editor);
    }

    document.execCommand(command, false, content);
    notifyEditorInput(editor);
    savedSelection.current = null;
  };

  const toggleJournalPicker = (picker) => {
    if (activeJournalPicker === picker) {
      setActiveJournalPicker(null);
      savedSelection.current = null;
      return;
    }

    setActiveJournalPicker(picker);
  };

  const insertEmoji = (emoji) => {
    insertContent("insertText", emoji);
    setActiveJournalPicker(null);
  };

  const insertNodeAtSelection = (node) => {
    const savedRange = savedSelection.current;
    const editor =
      getEditorForNode(savedRange?.commonAncestorContainer) ??
      getEditorForSelection();
    if (!editor) return false;

    const selection = window.getSelection();
    if (
      savedRange &&
      editor.contains(savedRange.commonAncestorContainer)
    ) {
      editor.focus();
      selection?.removeAllRanges();
      selection?.addRange(savedRange);
    } else {
      focusEditorAtEnd(editor);
    }

    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    if (!range) {
      console.error("Unable to place content in the editor.");
      return false;
    }

    range.deleteContents();
    range.insertNode(node);
    const spacer = editor.ownerDocument.createTextNode("\u00A0");
    node.after(spacer);
    range.setStartAfter(spacer);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    notifyEditorInput(editor);
    savedSelection.current = null;
    return true;
  };

  const insertGiphySticker = ({ embedUrl, title }) => {
    const safeEmbedUrl = getSafeGiphyEmbedUrl(embedUrl);
    if (!safeEmbedUrl) {
      console.error("GIPHY returned an invalid sticker embed URL.");
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.className = "journal-sticker-embed";
    iframe.src = safeEmbedUrl;
    iframe.title =
      typeof title === "string" && title.trim()
        ? title.trim().slice(0, 120)
        : "GIPHY sticker";
    iframe.setAttribute("contenteditable", "false");
    iframe.setAttribute("loading", "lazy");
    iframe.setAttribute("allowfullscreen", "");
    iframe.setAttribute("frameborder", "0");

    if (insertNodeAtSelection(iframe)) setActiveJournalPicker(null);
  };

  const insertPlannerSticker = ({ src, label }) => {
    const safeSrc = getSafePlannerStickerSrc(src);
    if (!safeSrc) {
      console.error("Invalid local planner sticker path.");
      return;
    }

    const image = document.createElement("img");
    image.className = "planner-sticker-image";
    image.src = safeSrc;
    image.alt = label;
    image.setAttribute("contenteditable", "false");

    if (insertNodeAtSelection(image)) setActiveJournalPicker(null);
  };

  const insertLocalImage = async (file) => {
    setImageError("");

    if (!isSupportedLocalImageType(file.type)) {
      setImageError("Choose a PNG, JPEG, GIF, or WebP image.");
      return;
    }

    if (file.size > MAX_LOCAL_IMAGE_FILE_SIZE) {
      setImageError("Choose an image that is 1 MB or smaller.");
      return;
    }

    try {
      const source = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const safeSource = getSafeLocalImageDataUrl(reader.result);
          if (!safeSource) {
            reject(new Error("The selected file is not a supported image."));
            return;
          }
          resolve(safeSource);
        };
        reader.onerror = () => {
          reject(reader.error || new Error("The image could not be read."));
        };
        reader.readAsDataURL(file);
      });

      const image = document.createElement("img");
      image.className = "note-local-image";
      image.src = source;
      image.alt =
        file.name.replace(/\.[^.]+$/, "").trim().slice(0, 100) ||
        "Uploaded image";
      image.setAttribute("contenteditable", "false");

      if (insertNodeAtSelection(image)) setImageError("");
      else setImageError("Place the cursor in your note and try again.");
    } catch (error) {
      console.error("Could not read the selected image.", error);
      setImageError(
        "Could not read that image. Choose a supported image that is 1 MB or smaller."
      );
    }
  };

  const handleLocalImageChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void insertLocalImage(file);
  };

  const rememberSelection = () => {
    const selection = window.getSelection();
    savedSelection.current =
      selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
  };

  const rememberSelectionIfMissing = () => {
    if (!savedSelection.current) rememberSelection();
  };

  const applyFontFamily = (event) => {
    const selection = window.getSelection();
    const range = savedSelection.current;

    if (selection && range) {
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const editor = getEditorForSelection();
    if (!editor) return;

    const family = event.target.value;
    document.execCommand("fontName", false, family);
    notifyEditorInput(editor);
    setFontFamily(family);
    savedSelection.current = null;
  };

  return (
    <div className="note-toolbar" role="toolbar" aria-label="Journal formatting">
      <div className="toolbar-main-row">
        <div className="toolbar-group">
          <select
            className="journal-font-select input-block"
            aria-label="Font family"
            title="Font family"
            value={fontFamily}
            onMouseDown={rememberSelection}
            onFocus={rememberSelectionIfMissing}
            onChange={applyFontFamily}
          >
            <option value="" disabled>
              Font
            </option>
            <option value="DM Sans">DM Sans</option>
            <option value="Caveat">Caveat</option>
            <option value="Georgia">Georgia</option>
            <option value="Arial">Arial</option>
            <option value="Courier New">Courier New</option>
          </select>

          <button
            type="button"
            title="Bold"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("bold");
            }}
          >
            <strong>B</strong>
          </button>

          <button
            type="button"
            title="Italic"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("italic");
            }}
          >
            <em>I</em>
          </button>

          <button
            type="button"
            title="Underline"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("underline");
            }}
          >
            <u>U</u>
          </button>

          <button
            type="button"
            title="Strikethrough"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("strikeThrough");
            }}
          >
            <s>S</s>
          </button>

          <button
            type="button"
            title="Undo"
            aria-label="Undo"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("undo");
            }}
          >
            ↶
          </button>

          <button
            type="button"
            title="Redo"
            aria-label="Redo"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("redo");
            }}
          >
            ↷
          </button>
        </div>

        <div className="toolbar-group">
          <Highlighter />
          <Pen />
          <Eraser />
        </div>

        <div className="toolbar-group">
          <button
            type="button"
            title="Bullet list"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("insertUnorderedList");
            }}
          >
            •≡
          </button>

          <button
            type="button"
            title="Numbered list"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("insertOrderedList");
            }}
          >
            1≡
          </button>

          <button
            type="button"
            title="Quote"
            aria-label="Quote"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("formatBlock", "blockquote");
            }}
          >
            “
          </button>

          <button
            type="button"
            title="Continue with normal text"
            aria-label="Normal text"
            onMouseDown={(e) => {
              e.preventDefault();
              formatText("formatBlock", "p");
            }}
          >
            ¶
          </button>
        </div>
      </div>

      <div className="toolbar-journal-row">
        <div className="toolbar-group journal-tools">
          <button
            type="button"
            className="tool-button journal-tool-button"
            title="Insert today's date"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() =>
              insertContent(
                "insertHTML",
                `<p><strong>Date:</strong> ${new Date().toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}</p>`,
              )
            }
          >
            📅 Date
          </button>

          <div className="journal-tool-wrapper">
            <button
              type="button"
              className="tool-button journal-tool-button"
              title="Add a mood check-in"
              aria-expanded={activeJournalPicker === "mood"}
              onMouseDown={(event) => {
                event.preventDefault();
                rememberSelectionIfMissing();
              }}
              onClick={() => toggleJournalPicker("mood")}
            >
              🙂 Mood
            </button>
            {activeJournalPicker === "mood" && (
              <div
                className="journal-tool-menu"
                role="menu"
                aria-label="Choose a mood"
              >
                {[
                  ["😊", "Happy"],
                  ["😌", "Calm"],
                  ["😐", "Okay"],
                  ["😟", "Anxious"],
                  ["😔", "Sad"],
                ].map(([emoji, mood]) => (
                  <button
                    key={mood}
                    type="button"
                    role="menuitem"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      insertContent(
                        "insertHTML",
                        `<p><strong>Mood:</strong> ${emoji} ${mood}</p>`,
                      );
                      setActiveJournalPicker(null);
                    }}
                  >
                    {emoji} {mood}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="journal-tool-wrapper local-image-wrapper">
            <input
              ref={imageInput}
              className="local-image-input"
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              aria-label="Choose an image from your device"
              hidden
              onChange={handleLocalImageChange}
            />
            <button
              type="button"
              className="tool-button journal-tool-button"
              title="Add a local image (up to 1 MB)"
              onMouseDown={(event) => {
                event.preventDefault();
                rememberSelection();
              }}
              onClick={() => imageInput.current?.click()}
            >
              🖼 Image
            </button>
            {imageError && (
              <p className="local-image-error" role="alert">
                {imageError}
              </p>
            )}
          </div>

          <div className="journal-tool-wrapper">
            <button
              type="button"
              className="tool-button journal-tool-button"
              title="Insert an emoji"
              aria-expanded={activeJournalPicker === "emoji"}
              onMouseDown={(event) => {
                event.preventDefault();
                rememberSelectionIfMissing();
              }}
              onClick={() => toggleJournalPicker("emoji")}
            >
              😀 Emoji
            </button>
            {activeJournalPicker === "emoji" && (
              <div
                className="journal-tool-menu emoji-picker-menu"
                role="dialog"
                aria-label="Choose an emoji"
              >
                <Suspense
                  fallback={
                    <div className="emoji-picker-loading" role="status">
                      Loading emojis...
                    </div>
                  }
                >
                  <EmojiPicker
                    className="journal-emoji-picker"
                    colorScheme="light"
                    emojiStyle="native"
                    height={360}
                    lazyLoadEmojis
                    onEmojiClick={(emojiData) => insertEmoji(emojiData.emoji)}
                    previewConfig={{ showPreview: false }}
                    width="100%"
                  />
                </Suspense>
              </div>
            )}
          </div>

          <div className="journal-tool-wrapper">
            <button
              type="button"
              className="tool-button journal-tool-button"
              title="Insert a sticker"
              aria-expanded={activeJournalPicker === "sticker"}
              onMouseDown={(event) => {
                event.preventDefault();
                rememberSelection();
              }}
              onClick={() => toggleJournalPicker("sticker")}
            >
              ✨ Stickers
            </button>
            {activeJournalPicker === "sticker" && (
              <div
                className="journal-tool-menu sticker-picker-menu"
                role="dialog"
                aria-label="Choose a sticker"
              >
                <div
                  className="sticker-picker-tabs"
                  role="group"
                  aria-label="Sticker collection"
                >
                  <button
                    type="button"
                    className={stickerMode === "planner" ? "active" : ""}
                    aria-pressed={stickerMode === "planner"}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setStickerMode("planner")}
                  >
                    Planner
                  </button>
                  <button
                    type="button"
                    className={stickerMode === "animated" ? "active" : ""}
                    aria-pressed={stickerMode === "animated"}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setStickerMode("animated")}
                  >
                    Animated
                  </button>
                </div>
                {stickerMode === "planner" ? (
                  <PlannerStickerPicker
                    onStickerSelect={insertPlannerSticker}
                  />
                ) : (
                  <GiphyStickerPicker
                    onStickerSelect={insertGiphySticker}
                  />
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="tool-button journal-tool-button"
            title="Insert a gratitude prompt"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() =>
              insertContent(
                "insertHTML",
                "<p><strong>Gratitude</strong></p><p>Today, I am grateful for...</p><p><br></p>",
              )
            }
          >
            💛 Gratitude
          </button>
        </div>
      </div>
    </div>
  );
}

export default NoteToolbar;