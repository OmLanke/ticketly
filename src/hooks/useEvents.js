import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEvents, setSearchQuery, setActiveCategory } from '../store/eventsSlice';

export function useEvents() {
  const dispatch = useDispatch();
  const { list, loading, error, searchQuery, activeCategory } = useSelector(
    (state) => state.events
  );

  useEffect(() => {
    dispatch(fetchEvents({ category: activeCategory }));
  }, [dispatch, activeCategory]);

  const filteredEvents = list.filter((event) =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return {
    events: filteredEvents,
    loading,
    error,
    searchQuery,
    activeCategory,
    setSearchQuery: (q) => dispatch(setSearchQuery(q)),
    setActiveCategory: (cat) => dispatch(setActiveCategory(cat)),
    refetch: () => dispatch(fetchEvents({ category: activeCategory })),
  };
}
