import api from './api';

export async function getEvents(filters = {}) {
  const params = {};
  if (filters.category && filters.category !== 'all') {
    params.category = filters.category;
  }

  const [eventsRes, venuesRes] = await Promise.all([
    api.get('/events', { params }),
    api.get('/venues'),
  ]);

  const venuesById = new Map((venuesRes.data || []).map((venue) => [venue.id, venue]));

  return (eventsRes.data || []).map((event) => ({
    ...event,
    venue: venuesById.get(event.venue_id) || null,
  }));
}

export async function getEventById(id) {
  const eventRes = await api.get(`/events/${id}`);
  const event = eventRes.data;
  if (!event?.venue_id) return event;

  try {
    const venueRes = await api.get(`/venues/${event.venue_id}`);
    return { ...event, venue: venueRes.data };
  } catch {
    return { ...event, venue: null };
  }
}
