// Data persistence utilities using localStorage
import { isValidDateKey } from "./plannerUtils";

const NOTES_KEY = 'paper-notes-notes';
const NOTEBOOKS_KEY = 'paper-notes-notebooks';
const PLANNER_ITEMS_KEY = "paper-notes-planner-items";
const GOALS_KEY = "paper-notes-goals";
const warnedDataKeys = new Set();

const isValidId = (id) => Number.isSafeInteger(id) && id > 0;

const logDataIssue = (key, message, error) => {
  if (warnedDataKeys.has(key)) return;
  warnedDataKeys.add(key);
  console.error(message, error || "");
};

const withUniqueIds = (records, key) => {
  const usedIds = new Set();
  let nextId = 1;
  let changed = false;

  const normalized = records.map((record) => {
    let id = record.id;
    if (!isValidId(id) || usedIds.has(id)) {
      while (usedIds.has(nextId)) nextId += 1;
      id = nextId;
      nextId += 1;
      changed = true;
    }
    usedIds.add(id);
    return id === record.id ? record : { ...record, id };
  });

  if (changed) {
    logDataIssue(key, `Invalid or duplicate IDs found in ${key}; assigned unique IDs.`);
  }
  return normalized;
};

const readStoredRecords = (key, fallback, normalize) => {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return normalize(fallback.map((record) => ({ ...record })));

    const records = JSON.parse(stored);
    if (!Array.isArray(records)) {
      throw new Error("Stored data must be an array.");
    }
    return normalize(records);
  } catch (error) {
    logDataIssue(key, `Could not read ${key}; using safe fallback data.`, error);
    return normalize(fallback.map((record) => ({ ...record })));
  }
};

const normalizeNotes = (records) => {
  const validRecords = records.filter(
    (note) => note && typeof note === "object" && !Array.isArray(note),
  );
  if (validRecords.length !== records.length) {
    logDataIssue(NOTES_KEY, "Ignored invalid note records.");
  }

  return withUniqueIds(
    validRecords.map((note) => ({
      ...note,
      title: typeof note.title === "string" ? note.title : "Untitled",
      content: typeof note.content === "string" ? note.content : "",
      category: typeof note.category === "string" ? note.category : "personal",
      tags: Array.isArray(note.tags)
        ? note.tags.filter((tag) => typeof tag === "string")
        : typeof note.tag === "string"
          ? [note.tag]
          : [],
      color: typeof note.color === "string" ? note.color : "yellow",
      ...(note.journalDate !== undefined
        ? {
            journalDate: isValidDateKey(note.journalDate)
              ? note.journalDate
              : null,
          }
        : {}),
    })),
    NOTES_KEY,
  );
};

const normalizeNotebooks = (records) => {
  const validRecords = records.filter(
    (notebook) =>
      notebook &&
      typeof notebook === "object" &&
      !Array.isArray(notebook) &&
      typeof notebook.name === "string" &&
      notebook.name.trim(),
  );
  if (validRecords.length !== records.length) {
    logDataIssue(NOTEBOOKS_KEY, "Ignored invalid notebook records.");
  }

  return withUniqueIds(
    validRecords.map((notebook) => ({
      ...notebook,
      name: notebook.name.trim(),
      cover: typeof notebook.cover === "string" ? notebook.cover : "classic-paper",
      color:
        typeof notebook.color === "string" &&
        /^#[\da-f]{3,8}$/i.test(notebook.color)
          ? notebook.color
          : "#f7f0df",
      folder: typeof notebook.folder === "string" ? notebook.folder : "No folder",
      count:
        Number.isSafeInteger(notebook.count) && notebook.count >= 0
          ? notebook.count
          : 0,
    })),
    NOTEBOOKS_KEY,
  );
};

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
  return readStoredRecords(NOTES_KEY, defaultNotes, normalizeNotes);
};

export const sortNotesPinnedFirst = (notes) =>
  [...notes].sort(
    (left, right) =>
      Number(Boolean(right.pinned)) - Number(Boolean(left.pinned)),
  );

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
    const plannerItems = getPlannerItems().map((item) =>
      item.noteId === id ? { ...item, noteId: null } : item,
    );
    persistBackupData({
      notes: filtered,
      notebooks: getNotebooks(),
      plannerItems,
      goals: getGoals(),
    });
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
  return readStoredRecords(NOTEBOOKS_KEY, defaultNotebooks, normalizeNotebooks);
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
      const currentNotebook = notebooks[index];
      const updatedAt = new Date().toISOString();
      const updatedNotebook = {
        ...currentNotebook,
        ...notebookData,
        updatedAt,
      };
      notebooks[index] = updatedNotebook;

      const previousCategory = currentNotebook.name.trim().toLowerCase();
      const nextCategory = updatedNotebook.name.trim().toLowerCase();
      if (previousCategory !== nextCategory) {
        const notes = getNotes().map((note) =>
          note.category?.trim().toLowerCase() === previousCategory
            ? { ...note, category: nextCategory, updatedAt }
            : note,
        );
        persistBackupData({
          notes,
          notebooks,
          plannerItems: getPlannerItems(),
          goals: getGoals(),
        });
      } else {
        localStorage.setItem(NOTEBOOKS_KEY, JSON.stringify(notebooks));
      }
      return updatedNotebook;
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
    const plannerItems = getPlannerItems().map((item) =>
      item.notebookId === id ? { ...item, notebookId: null } : item,
    );
    const goals = getGoals().map((goal) =>
      goal.notebookId === id ? { ...goal, notebookId: null } : goal,
    );
    persistBackupData({
      notes: getNotes(),
      notebooks: filtered,
      plannerItems,
      goals,
    });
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

const isValidTime = (time) =>
  typeof time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);

const normalizePlannerItems = (records) => {
  const validRecords = records.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      typeof item.title === "string" &&
      item.title.trim() &&
      isValidDateKey(item.date),
  );
  if (validRecords.length !== records.length) {
    logDataIssue(
      PLANNER_ITEMS_KEY,
      "Ignored planner entries with missing titles or invalid dates.",
    );
  }

  const noteIds = new Set(getNotes().map((note) => note.id));
  const notebookIds = new Set(getNotebooks().map((notebook) => notebook.id));
  const hasMissingReferences = validRecords.some(
    (item) =>
      (item.noteId != null && !noteIds.has(item.noteId)) ||
      (item.notebookId != null && !notebookIds.has(item.notebookId)),
  );
  if (hasMissingReferences) {
    logDataIssue(
      PLANNER_ITEMS_KEY,
      "Cleared planner references to missing notes or notebooks.",
    );
  }

  return withUniqueIds(
    validRecords.map((item) => ({
      ...item,
      title: item.title.trim().slice(0, 120),
      description:
        typeof item.description === "string" ? item.description.slice(0, 2000) : "",
      kind: item.kind === "event" ? "event" : "task",
      time: isValidTime(item.time) ? item.time : "",
      completed: item.completed === true,
      noteId: noteIds.has(item.noteId) ? item.noteId : null,
      notebookId: notebookIds.has(item.notebookId) ? item.notebookId : null,
    })),
    PLANNER_ITEMS_KEY,
  );
};

const normalizeGoals = (records) => {
  const validRecords = records.filter(
    (goal) =>
      goal &&
      typeof goal === "object" &&
      !Array.isArray(goal) &&
      typeof goal.title === "string" &&
      goal.title.trim(),
  );
  if (validRecords.length !== records.length) {
    logDataIssue(GOALS_KEY, "Ignored invalid goal records.");
  }

  const notebookIds = new Set(getNotebooks().map((notebook) => notebook.id));
  const hasInvalidDates = validRecords.some(
    (goal) =>
      goal.targetDate != null &&
      goal.targetDate !== "" &&
      !isValidDateKey(goal.targetDate),
  );
  if (hasInvalidDates) {
    logDataIssue(GOALS_KEY, "Removed invalid goal target dates.");
  }

  return withUniqueIds(
    validRecords.map((goal) => ({
      ...goal,
      title: goal.title.trim().slice(0, 120),
      description:
        typeof goal.description === "string"
          ? goal.description.slice(0, 2000)
          : "",
      targetDate: isValidDateKey(goal.targetDate) ? goal.targetDate : null,
      completed: goal.completed === true,
      notebookId: notebookIds.has(goal.notebookId) ? goal.notebookId : null,
    })),
    GOALS_KEY,
  );
};

const saveCollection = (key, records) => {
  try {
    localStorage.setItem(key, JSON.stringify(records));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
    throw error;
  }
};

const getNextRecordId = (records) => {
  const ids = new Set(records.map((record) => record.id));
  let id = 1;
  while (ids.has(id)) id += 1;
  return id;
};

export const getPlannerItems = () =>
  readStoredRecords(PLANNER_ITEMS_KEY, [], normalizePlannerItems);

export const savePlannerItem = (itemData) => {
  const items = getPlannerItems();
  const nextItem = normalizePlannerItems([
    { ...itemData, id: getNextRecordId(items) },
  ])[0];
  if (!nextItem) throw new Error("Planner entry has an invalid title or date.");
  saveCollection(PLANNER_ITEMS_KEY, [nextItem, ...items]);
  return nextItem;
};

export const updatePlannerItem = (id, changes) => {
  const items = getPlannerItems();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return null;

  const updatedItem = normalizePlannerItems([{ ...items[index], ...changes }])[0];
  if (!updatedItem) throw new Error("Planner entry has an invalid title or date.");
  items[index] = updatedItem;
  saveCollection(PLANNER_ITEMS_KEY, items);
  return updatedItem;
};

export const deletePlannerItem = (id) => {
  const items = getPlannerItems();
  saveCollection(
    PLANNER_ITEMS_KEY,
    items.filter((item) => item.id !== id),
  );
  return true;
};

export const getGoals = () => readStoredRecords(GOALS_KEY, [], normalizeGoals);

export const saveGoal = (goalData) => {
  const goals = getGoals();
  const nextGoal = normalizeGoals([
    { ...goalData, id: getNextRecordId(goals) },
  ])[0];
  if (!nextGoal) throw new Error("Goal must have a title.");
  saveCollection(GOALS_KEY, [nextGoal, ...goals]);
  return nextGoal;
};

export const updateGoal = (id, changes) => {
  const goals = getGoals();
  const index = goals.findIndex((goal) => goal.id === id);
  if (index < 0) return null;

  const updatedGoal = normalizeGoals([{ ...goals[index], ...changes }])[0];
  if (!updatedGoal) throw new Error("Goal must have a title.");
  goals[index] = updatedGoal;
  saveCollection(GOALS_KEY, goals);
  return updatedGoal;
};

export const deleteGoal = (id) => {
  const goals = getGoals();
  saveCollection(
    GOALS_KEY,
    goals.filter((goal) => goal.id !== id),
  );
  return true;
};

const persistBackupData = ({ notes, notebooks, plannerItems, goals }) => {
  const entries = [
    [NOTES_KEY, notes],
    [NOTEBOOKS_KEY, notebooks],
    [PLANNER_ITEMS_KEY, plannerItems],
    [GOALS_KEY, goals],
  ];
  const previousValues = new Map();

  try {
    entries.forEach(([key]) => previousValues.set(key, localStorage.getItem(key)));
    entries.forEach(([key, value]) =>
      localStorage.setItem(key, JSON.stringify(value)),
    );
  } catch (error) {
    try {
      entries.forEach(([key]) => {
        if (!previousValues.has(key)) return;
        const previousValue = previousValues.get(key);
        if (previousValue === null) localStorage.removeItem(key);
        else localStorage.setItem(key, previousValue);
      });
    } catch (restoreError) {
      console.error(
        "Could not restore local data after failed backup import:",
        restoreError,
      );
    }
    throw error;
  }
};

const sameNote = (left, right) =>
  left.title === right.title &&
  left.content === right.content &&
  left.category === right.category &&
  left.date === right.date &&
  left.color === right.color &&
  Boolean(left.favorite) === Boolean(right.favorite) &&
  Boolean(left.pinned) === Boolean(right.pinned) &&
  JSON.stringify(left.tags || []) === JSON.stringify(right.tags || []) &&
  left.journalDate === right.journalDate &&
  left.createdAt === right.createdAt;

const sameNotebook = (left, right) =>
  left.name === right.name &&
  left.cover === right.cover &&
  left.color === right.color &&
  left.folder === right.folder &&
  left.createdAt === right.createdAt;

const samePlannerItem = (left, right) =>
  left.title === right.title &&
  left.date === right.date &&
  left.kind === right.kind &&
  left.time === right.time &&
  left.description === right.description &&
  Boolean(left.completed) === Boolean(right.completed) &&
  left.noteId === right.noteId &&
  left.notebookId === right.notebookId;

const sameGoal = (left, right) =>
  left.title === right.title &&
  left.description === right.description &&
  left.targetDate === right.targetDate &&
  Boolean(left.completed) === Boolean(right.completed) &&
  left.notebookId === right.notebookId;

const mergeRecords = (
  existingRecords,
  incomingRecords,
  areSame,
  transform = (record) => record,
  onResolved = () => {},
) => {
  let nextId = Math.max(0, ...existingRecords.map((record) => record.id));
  const added = [];

  incomingRecords.forEach((incomingRecord) => {
    const record = transform(incomingRecord);
    const existing = existingRecords.find((item) => item.id === record.id);
    if (existing && areSame(existing, record)) {
      onResolved(incomingRecord, existing);
      return;
    }

    const id = existing ? ++nextId : record.id;
    const resolved = { ...record, id };
    added.push(resolved);
    onResolved(incomingRecord, resolved);
  });

  return added;
};

export const mergeBackupData = (backup) => {
  const notes = getNotes();
  const notebooks = getNotebooks();
  const plannerItems = getPlannerItems();
  const goals = getGoals();
  const noteIdMap = new Map();
  const notebookIdMap = new Map();
  const notesToAdd = mergeRecords(
    notes,
    backup.notes,
    sameNote,
    (note) => note,
    (incoming, resolved) => noteIdMap.set(incoming.id, resolved.id),
  );
  const notebooksToAdd = mergeRecords(
    notebooks,
    backup.notebooks,
    sameNotebook,
    (notebook) => notebook,
    (incoming, resolved) =>
      notebookIdMap.set(incoming.id, resolved.id),
  );
  const knownNoteIds = new Set([
    ...notes.map((note) => note.id),
    ...notesToAdd.map((note) => note.id),
  ]);
  const knownNotebookIds = new Set([
    ...notebooks.map((notebook) => notebook.id),
    ...notebooksToAdd.map((notebook) => notebook.id),
  ]);
  const plannerItemsToAdd = mergeRecords(
    plannerItems,
    backup.plannerItems || [],
    samePlannerItem,
    (item) => {
      const mappedNoteId =
        item.noteId == null
          ? null
          : noteIdMap.get(item.noteId) ?? item.noteId;
      const mappedNotebookId =
        item.notebookId == null
          ? null
          : notebookIdMap.get(item.notebookId) ?? item.notebookId;
      return {
        ...item,
        noteId: knownNoteIds.has(mappedNoteId) ? mappedNoteId : null,
        notebookId: knownNotebookIds.has(mappedNotebookId)
          ? mappedNotebookId
          : null,
      };
    },
  );
  const goalsToAdd = mergeRecords(
    goals,
    backup.goals || [],
    sameGoal,
    (goal) => {
      const mappedNotebookId =
        goal.notebookId == null
          ? null
          : notebookIdMap.get(goal.notebookId) ?? goal.notebookId;
      return {
        ...goal,
        notebookId: knownNotebookIds.has(mappedNotebookId)
          ? mappedNotebookId
          : null,
      };
    },
  );

  persistBackupData({
    notes: [...notes, ...notesToAdd],
    notebooks: [...notebooks, ...notebooksToAdd],
    plannerItems: [...plannerItems, ...plannerItemsToAdd],
    goals: [...goals, ...goalsToAdd],
  });

  return {
    notesAdded: notesToAdd.length,
    notebooksAdded: notebooksToAdd.length,
    plannerItemsAdded: plannerItemsToAdd.length,
    goalsAdded: goalsToAdd.length,
  };
};

export const replaceBackupData = (backup) => {
  persistBackupData({
    notes: backup.notes,
    notebooks: backup.notebooks,
    plannerItems: backup.plannerItems || [],
    goals: backup.goals || [],
  });
};

// Clear all data (for development/testing)
export const clearAllData = () => {
  try {
    localStorage.removeItem(NOTES_KEY);
    localStorage.removeItem(NOTEBOOKS_KEY);
    localStorage.removeItem(PLANNER_ITEMS_KEY);
    localStorage.removeItem(GOALS_KEY);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
