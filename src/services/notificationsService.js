/**
 * notificationsService.js
 *
 * Wraps expo-notifications to schedule and cancel local event-reminder
 * notifications.  No server push token is required — everything is local.
 *
 * Reminder strategy:
 *   • 24 hours before the event  → "Tomorrow: <title>"
 *   •  1 hour  before the event  → "Starting soon: <title>"
 *
 * Notification IDs are stored in AsyncStorage under
 *   `notif_ids_<bookingId>`  →  JSON array of notification identifier strings
 * so they can be cancelled if needed.
 */
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIF_KEY = (bookingId) => `notif_ids_${bookingId}`;

// Configure how notifications are presented while the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Request notification permissions.
 * Returns true if granted, false otherwise.
 */
export async function requestNotificationPermission() {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule reminders for a confirmed booking.
 *
 * @param {{ id: string, event_title: string, event_date: string }} booking
 */
export async function scheduleEventReminders(booking) {
  const granted = await requestNotificationPermission();
  if (!granted) return;

  const eventTime = new Date(booking.event_date).getTime();
  const now = Date.now();

  const scheduledIds = [];

  const reminders = [
    {
      offsetMs: 24 * 60 * 60 * 1000,
      title: `Tomorrow: ${booking.event_title}`,
      body: "Don't forget — your event starts in 24 hours. Open your ticket to get ready!",
    },
    {
      offsetMs: 60 * 60 * 1000,
      title: `Starting soon: ${booking.event_title}`,
      body: 'Your event begins in 1 hour. Open the app to view your QR ticket.',
    },
  ];

  for (const { offsetMs, title, body } of reminders) {
    const triggerTime = eventTime - offsetMs;
    if (triggerTime <= now) continue; // already past — skip

    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: { bookingId: booking.id },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(triggerTime),
        },
      });
      scheduledIds.push(id);
    } catch (_) {
      // Scheduling can silently fail on some simulators — non-fatal
    }
  }

  if (scheduledIds.length > 0) {
    await AsyncStorage.setItem(NOTIF_KEY(booking.id), JSON.stringify(scheduledIds));
  }
}

/**
 * Cancel all reminders associated with a booking.
 *
 * @param {string} bookingId
 */
export async function cancelEventReminders(bookingId) {
  try {
    const raw = await AsyncStorage.getItem(NOTIF_KEY(bookingId));
    if (!raw) return;
    const ids = JSON.parse(raw);
    await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
    await AsyncStorage.removeItem(NOTIF_KEY(bookingId));
  } catch (_) {
    // Non-fatal
  }
}

/**
 * Cancel ALL scheduled Ticketly notifications (e.g. on logout).
 */
export async function cancelAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
