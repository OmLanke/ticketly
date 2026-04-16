import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadTickets } from '../store/ticketsSlice';

export function useTickets() {
  const dispatch = useDispatch();
  const { myTickets } = useSelector((state) => state.tickets);

  useEffect(() => {
    dispatch(loadTickets());
  }, [dispatch]);

  return { myTickets };
}
