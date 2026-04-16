import { useState, useEffect, useRef, useCallback } from 'react';
import { getVenueById } from '../services/venuesService';

/**
 * useVenue — fetches a venue by ID and optionally polls for updates.
 *
 * @param {string} venueId
 * @param {number} pollIntervalMs  Set to 0 (default) to disable polling.
 */
export function useVenue(venueId, pollIntervalMs = 0) {
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Track seat IDs that were available on the first load but are now booked
  const [newlyUnavailable, setNewlyUnavailable] = useState([]);
  const prevAvailableRef = useRef(null); // Set<seatId>

  const fetchVenue = useCallback(
    async (isInitial = false) => {
      if (!venueId) return;
      if (isInitial) setLoading(true);
      try {
        const data = await getVenueById(venueId);

        // Compute newly-unavailable seats
        const currentlyBooked = new Set(
          data.layout?.sections?.flatMap((sec) =>
            sec.rows?.flatMap((row) =>
              row.seats
                .filter((s) => s.status === 'booked')
                .map((s) => s.id)
            ) ?? []
          ) ?? []
        );

        if (prevAvailableRef.current !== null) {
          // Any seat that was available before and is now booked
          const diff = [...prevAvailableRef.current].filter((id) =>
            currentlyBooked.has(id)
          );
          if (diff.length > 0) {
            setNewlyUnavailable((prev) => [...new Set([...prev, ...diff])]);
          }
        }

        // Update the "previously available" baseline
        const nowAvailable = new Set(
          data.layout?.sections?.flatMap((sec) =>
            sec.rows?.flatMap((row) =>
              row.seats
                .filter((s) => s.status === 'available')
                .map((s) => s.id)
            ) ?? []
          ) ?? []
        );
        prevAvailableRef.current = nowAvailable;

        setVenue(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        if (isInitial) setLoading(false);
      }
    },
    [venueId]
  );

  // Initial fetch
  useEffect(() => {
    fetchVenue(true);
  }, [fetchVenue]);

  // Polling
  useEffect(() => {
    if (!pollIntervalMs || pollIntervalMs <= 0) return;
    const timer = setInterval(() => fetchVenue(false), pollIntervalMs);
    return () => clearInterval(timer);
  }, [fetchVenue, pollIntervalMs]);

  return { venue, loading, error, newlyUnavailable, refetch: () => fetchVenue(false) };
}
