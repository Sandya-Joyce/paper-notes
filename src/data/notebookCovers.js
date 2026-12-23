export const NOTEBOOK_COVERS = [
  { id: "classic-paper", name: "Classic Paper", icon: "📄", color: "#f7f0df" },
  { id: "lined", name: "Lined Notebook", icon: "📓", color: "#f7f0df" },
  { id: "grid", name: "Grid Notebook", icon: "⊞", color: "#f7f0df" },
  { id: "craft", name: "Craft Brown", icon: "📕", color: "#a1887f" },
  { id: "mint", name: "Mint Green", icon: "📗", color: "#c8e6c9" },
  { id: "sky-blue", name: "Sky Blue", icon: "💙", color: "#b3e5fc" },
  { id: "lavender", name: "Lavender", icon: "💜", color: "#b39ddb" },
  { id: "blush", name: "Blush Pink", icon: "💗", color: "#f8bbd0" },
  { id: "dark", name: "Dark Slate", icon: "📙", color: "#46515e" },
  { id: "custom", name: "Custom", icon: "✏️" },
];

export const getNotebookCover = (coverId) =>
  NOTEBOOK_COVERS.find((cover) => cover.id === coverId) || NOTEBOOK_COVERS[0];
