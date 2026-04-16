/**
 * Builds the QR payload string for a confirmed booking.
 * @param {object} booking - The booking object from the API
 * @param {string} userId - Current user's ID
 * @returns {string} JSON string to encode in QR code
 */
export function buildQRPayload(booking, userId) {
  return JSON.stringify({
    bookingId: booking.id,
    userId,
    eventId: booking.event_id,
    seats: booking.seats,
    issuedAt: Date.now(),
  });
}

/**
 * Parses a QR payload string back to an object.
 * Returns null if the payload is invalid.
 */
export function parseQRPayload(payloadString) {
  try {
    return JSON.parse(payloadString);
  } catch {
    return null;
  }
}
