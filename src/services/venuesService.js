import api from './api';

export async function getVenueById(id) {
  const response = await api.get(`/venues/${id}`);
  return response.data;
}
