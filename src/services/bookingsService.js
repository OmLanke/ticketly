import api from './api';

export async function createBooking(bookingData) {
  const response = await api.post('/bookings', bookingData);
  return response.data;
}

export async function getBookingsByUser(userId) {
  const response = await api.get('/bookings', { params: { user_id: userId } });
  return response.data;
}

export async function updateBookingStatus(bookingId, status) {
  const response = await api.patch(`/bookings/${bookingId}`, { status });
  return response.data;
}
