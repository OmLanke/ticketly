import React, { createContext, useContext, useReducer } from 'react';
import { calculateTotal } from '../utils/priceCalculator';

const CartContext = createContext(null);

const initialState = {
  selectedSeats: [],
  eventId: null,
  priceTiers: [],
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_EVENT':
      // Reset cart whenever a new event/venue is opened
      return {
        ...initialState,
        eventId: action.payload.eventId,
        priceTiers: action.payload.priceTiers,
      };
    case 'ADD_SEAT': {
      const already = state.selectedSeats.find(
        (s) => s.id === action.payload.id
      );
      if (already) return state;
      return {
        ...state,
        selectedSeats: [...state.selectedSeats, action.payload],
      };
    }
    case 'REMOVE_SEAT':
      return {
        ...state,
        selectedSeats: state.selectedSeats.filter(
          (s) => s.id !== action.payload
        ),
      };
    case 'CLEAR_CART':
      return initialState;
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const setEvent = (eventId, priceTiers) =>
    dispatch({ type: 'SET_EVENT', payload: { eventId, priceTiers } });

  const addSeat = (seat) => dispatch({ type: 'ADD_SEAT', payload: seat });

  const removeSeat = (seatId) =>
    dispatch({ type: 'REMOVE_SEAT', payload: seatId });

  const clearCart = () => dispatch({ type: 'CLEAR_CART' });

  const totalPrice = calculateTotal(state.selectedSeats, state.priceTiers);

  return (
    <CartContext.Provider
      value={{
        selectedSeats: state.selectedSeats,
        eventId: state.eventId,
        priceTiers: state.priceTiers,
        totalPrice,
        setEvent,
        addSeat,
        removeSeat,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
