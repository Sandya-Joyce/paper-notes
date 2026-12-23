export function getTimeOfDay(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5 || hour >= 21) return "night";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
