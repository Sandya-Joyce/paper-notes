// Data persistence utilities using localStorage

const NOTES_KEY = 'paper-notes-notes';
const NOTEBOOKS_KEY = 'paper-notes-notebooks';

// Initialize with default data if empty
const defaultNotes = [
  {
    id: 1,
    title: "Morning pages",
    content: "Woke up with a crisp idea about the UI flow.",
    date: "Aug 12, 2026",
    category: "personal",
    tags: ["daily"],
    color: "yellow",
    createdAt: new Date("2026-08-12").toISOString(),
  },
  {
    id: 2,
    title: "React notes",
    content: "Remember to prefer keys and avoid mutating state.",
    date: "Aug 11, 2026",
    category: "learning",
    tags: ["react"],
    color: "blue",
    createdAt: new Date("2026-08-11").toISOString(),
  },
  {
    id: 3,
    title: "Meeting takeaways",
    content: "Discussed roadmap and next milestones.",
    date: "Aug 10, 2026",
    category: "work",
    tags: ["work"],
    color: "pink",
    createdAt: new Date("2026-08-10").toISOString(),
  }
];

const defaultNotebooks = [
  {
    id: 1,
    name: "Personal",
    cover: "classic-paper",
    color: "#f7f0df",
    folder: "No folder",
    count: 12,
    createdAt: new Date("2026-08-10").toISOString(),
  },
  {
    id: 2,
    name: "Work",
    cover: "lined",
    color: "#b3e5fc",
    folder: "Work",
    count: 8,
    createdAt: new Date("2026-08-09").toISOString(),
  },
  {
    id: 3,
    name: "Learning",
    cover: "grid",
    color: "#c8e6c9",
    folder: "Learning",
    count: 16,
    createdAt: new Date("2026-08-08").toISOString(),
  },
  {
    id: 4,
    name: "Ideas",
    cover: "craft",
    color: "#ffcc80",
    folder: "Creative",
    count: 5,
    createdAt: new Date("2026-08-07").toISOString(),
  },
];

// Notes functions
export const getNotes = () => {
  try {
    const stored = localStorage.getItem(NOTES_KEY);
    return stored ? JSON.parse(stored) : defaultNotes;
  } catch (error) {
    console.error('Error reading notes from localStorage:', error);
    return defaultNotes;
  }
};

export const saveNote = (noteData) => {
  try {
    const notes = getNotes();
    const newNote = {
      id: Math.max(...notes.map(n => n.id), 0) + 1,
      ...noteData,
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      createdAt: new Date().toISOString(),
    };
    const updatedNotes = [newNote, ...notes];
    localStorage.setItem(NOTES_KEY, JSON.stringify(updatedNotes));
    return newNote;
  } catch (error) {
    console.error('Error saving note to localStorage:', error);
    throw error;
  }
};

export const updateNote = (id, noteData) => {
  try {
    const notes = getNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) {
      notes[index] = { ...notes[index], ...noteData, updatedAt: new Date().toISOString() };
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      return notes[index];
    }
    return null;
  } catch (error) {
    console.error('Error updating note:', error);
    throw error;
  }
};

export const deleteNote = (id) => {
  try {
    const notes = getNotes();
    const filtered = notes.filter(n => n.id !== id);
    localStorage.setItem(NOTES_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting note:', error);
    throw error;
  }
};

export const getNote = (id) => {
  const notes = getNotes();
  return notes.find(n => n.id === id);
};

// Notebooks functions
export const getNotebooks = () => {
  try {
    const stored = localStorage.getItem(NOTEBOOKS_KEY);
    return stored ? JSON.parse(stored) : defaultNotebooks;
  } catch (error) {
    console.error('Error reading notebooks from localStorage:', error);
    return defaultNotebooks;
  }
};

export const saveNotebook = (notebookData) => {
  try {
    const notebooks = getNotebooks();
    const newNotebook = {
      id: Math.max(...notebooks.map(n => n.id), 0) + 1,
      ...notebookData,
      count: 0,
      createdAt: new Date().toISOString(),
    };
    const updatedNotebooks = [newNotebook, ...notebooks];
    localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(updatedNotebooks));
    return newNotebook;
  } catch (error) {
    console.error('Error saving notebook to localStorage:', error);
    throw error;
  }
};

export const updateNotebook = (id, notebookData) => {
  try {
    const notebooks = getNotebooks();
    const index = notebooks.findIndex(n => n.id === id);
    if (index !== -1) {
      notebooks[index] = { ...notebooks[index], ...notebookData, updatedAt: new Date().toISOString() };
      localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(notebooks));
      return notebooks[index];
    }
    return null;
  } catch (error) {
    console.error('Error updating notebook:', error);
    throw error;
  }
};

export const deleteNotebook = (id) => {
  try {
    const notebooks = getNotebooks();
    const filtered = notebooks.filter(n => n.id !== id);
    localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error deleting notebook:', error);
    throw error;
  }
};

export const getNotebook = (id) => {
  const notebooks = getNotebooks();
  return notebooks.find(n => n.id === id);
};

// Clear all data (for development/testing)
export const clearAllData = () => {
  try {
    localStorage.removeItem(NOTES_KEY);
    localStorage.removeItem(NOTEBOOKS_KEY);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
