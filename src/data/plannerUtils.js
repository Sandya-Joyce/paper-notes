const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateKey(value) {
  if (typeof value !== "string" || !DATE_KEY_PATTERN.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateFromKey(dateKey) {
  if (!isValidDateKey(dateKey)) return null;
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDaysToDateKey(dateKey, amount) {
  const date = dateFromKey(dateKey);
  if (!date || !Number.isInteger(amount)) return null;

  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function addMonthsToDateKey(dateKey, amount) {
  const date = dateFromKey(dateKey);
  if (!date || !Number.isInteger(amount)) return null;

  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + amount);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.toISOString().slice(0, 10);
}

export function getWeekDateKeys(dateKey) {
  const date = dateFromKey(dateKey);
  if (!date) return [];

  const mondayOffset = (date.getUTCDay() + 6) % 7;
  const monday = addDaysToDateKey(dateKey, -mondayOffset);
  return Array.from({ length: 7 }, (_, index) =>
    addDaysToDateKey(monday, index)
  );
}

export function getMonthCells(dateKey) {
  const selectedDate = dateFromKey(dateKey);
  if (!selectedDate) return [];

  const year = selectedDate.getUTCFullYear();
  const month = selectedDate.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, month, 1));
  const mondayOffset = (firstDay.getUTCDay() + 6) % 7;
  const gridStart = new Date(Date.UTC(year, month, 1 - mondayOffset));

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setUTCDate(gridStart.getUTCDate() + index);
    return {
      dateKey: date.toISOString().slice(0, 10),
      inMonth: date.getUTCMonth() === month,
    };
  });
}

export function formatDateKey(dateKey, options = {}) {
  const date = dateFromKey(dateKey);
  if (!date) return "";

  return new Intl.DateTimeFormat(undefined, {
    timeZone: "UTC",
    ...options,
  }).format(date);
}

export function getMonthLabel(dateKey) {
  return formatDateKey(dateKey, { month: "long", year: "numeric" });
}

export function getJournalDateForNote(note) {
  if (isValidDateKey(note?.journalDate)) return note.journalDate;

  if (!["daily", "gratitude"].includes(note?.category?.toLowerCase())) {
    return null;
  }

  const legacyDate =
    typeof note?.date === "string" ? new Date(note.date) : null;
  if (legacyDate && !Number.isNaN(legacyDate.getTime())) {
    return getTodayDateKey(legacyDate);
  }

  const createdAt =
    typeof note?.createdAt === "string" ? new Date(note.createdAt) : null;
  if (!createdAt || Number.isNaN(createdAt.getTime())) return null;
  return getTodayDateKey(createdAt);
}
