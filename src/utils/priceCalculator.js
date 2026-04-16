/**
 * Calculates total price for a list of selected seats given the event's price tiers.
 * @param {Array} selectedSeats - Array of { id, tier } objects
 * @param {Array} priceTiers - Array of { tier, price, color } from the event
 * @returns {number} Total price in INR
 */
export function calculateTotal(selectedSeats, priceTiers) {
  if (!selectedSeats || !priceTiers) return 0;
  return selectedSeats.reduce((total, seat) => {
    const tierInfo = priceTiers.find((t) => t.tier === seat.tier);
    return total + (tierInfo ? tierInfo.price : 0);
  }, 0);
}

/**
 * Formats a price number as Indian Rupee string.
 * @param {number} amount
 * @returns {string} e.g. "₹4,500"
 */
export function formatPrice(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}
