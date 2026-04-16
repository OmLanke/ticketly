/**
 * Formats an ISO date string to a human-readable event date/time.
 * @param {string} isoString
 * @returns {string} e.g. "Sat, 15 Nov 2025 • 7:00 PM"
 */
export function formatEventDate(isoString) {
  const date = new Date(isoString);
  const options = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const datePart = date.toLocaleDateString('en-IN', options);
  const timePart = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} • ${timePart.toUpperCase()}`;
}

/**
 * Returns "Today", "Tomorrow", or a short date string.
 */
export function getRelativeDate(isoString) {
  const event = new Date(isoString);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (event.toDateString() === today.toDateString()) return 'Today';
  if (event.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return event.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
