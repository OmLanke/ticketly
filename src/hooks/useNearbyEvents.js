import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { useSelector } from 'react-redux';

/**
 * Haversine distance in km between two lat/lng points.
 */
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Returns events whose venue is within `radiusKm` of the device location.
 * Falls back to an empty array if permission is denied or location is unavailable.
 *
 * @param {number} radiusKm  - Search radius (default 50 km).
 */
export function useNearbyEvents(radiusKm = 50) {
  const allEvents = useSelector((state) => state.events.list);

  const [nearbyEvents, setNearbyEvents] = useState([]);
  const [locationStatus, setLocationStatus] = useState('idle'); // 'idle' | 'loading' | 'granted' | 'denied' | 'error'
  const [userCoords, setUserCoords] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLocationStatus('loading');
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (!cancelled) setLocationStatus('denied');
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (cancelled) return;
        const { latitude, longitude } = pos.coords;
        setUserCoords({ latitude, longitude });
        setLocationStatus('granted');
      } catch (err) {
        if (!cancelled) setLocationStatus('error');
      }
    }

    run();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!userCoords || allEvents.length === 0) return;

    // allEvents items have a `venue` object embedded after the eventsSlice fetch,
    // OR we match by venue_id against the venues array in Redux if available.
    const filtered = allEvents.filter((event) => {
      const venue = event.venue; // embedded by eventsService.getEvents if present
      if (!venue || venue.latitude == null || venue.longitude == null) return false;
      const dist = haversineKm(
        userCoords.latitude,
        userCoords.longitude,
        venue.latitude,
        venue.longitude
      );
      return dist <= radiusKm;
    });

    // attach distance for UI display
    const withDistance = filtered.map((event) => ({
      ...event,
      _distanceKm: Math.round(
        haversineKm(
          userCoords.latitude,
          userCoords.longitude,
          event.venue.latitude,
          event.venue.longitude
        )
      ),
    }));

    withDistance.sort((a, b) => a._distanceKm - b._distanceKm);
    setNearbyEvents(withDistance);
  }, [userCoords, allEvents, radiusKm]);

  return { nearbyEvents, locationStatus, userCoords };
}
