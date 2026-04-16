import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ticketsSlice = createSlice({
  name: 'tickets',
  initialState: {
    myTickets: [],
  },
  reducers: {
    setTickets(state, action) {
      state.myTickets = action.payload;
    },
    addTicket(state, action) {
      state.myTickets.push(action.payload);
    },
  },
});

export const { setTickets, addTicket } = ticketsSlice.actions;

// Thunk: load tickets from AsyncStorage
export const loadTickets = () => async (dispatch) => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const ticketKeys = keys.filter((k) => k.startsWith('ticket_'));
    if (ticketKeys.length === 0) return;
    const pairs = await AsyncStorage.multiGet(ticketKeys);
    const tickets = pairs
      .map(([, value]) => {
        try {
          return JSON.parse(value);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    dispatch(setTickets(tickets));
  } catch (err) {
    console.warn('Failed to load tickets from storage:', err);
  }
};

// Thunk: save a new ticket to AsyncStorage and Redux
export const saveTicket = (ticket) => async (dispatch) => {
  try {
    await AsyncStorage.setItem(`ticket_${ticket.id}`, JSON.stringify(ticket));
    dispatch(addTicket(ticket));
  } catch (err) {
    console.warn('Failed to save ticket:', err);
  }
};

export default ticketsSlice.reducer;
