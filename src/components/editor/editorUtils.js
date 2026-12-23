export function getEditorForNode(node) {
  const element =
    node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;

  return element?.closest('[contenteditable="true"]') ?? null;
}

export function getEditorForSelection() {
  const selection = window.getSelection();

  return (
    getEditorForNode(selection?.anchorNode) ??
    document.activeElement?.closest?.('[contenteditable="true"]') ??
    document.querySelector('[contenteditable="true"]') ??
    null
  );
}

export function notifyEditorInput(editor) {
  editor?.dispatchEvent(new Event("input", { bubbles: true }));
}
