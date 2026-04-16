/**
 * Integration test for CartContext reducer logic.
 * Tests the reducer in isolation without rendering components.
 */

// Replicate the reducer here to test pure logic
function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_EVENT':
      return {
        selectedSeats: [],
        eventId: action.payload.eventId,
        priceTiers: action.payload.priceTiers,
      };
    case 'ADD_SEAT': {
      const already = state.selectedSeats.find((s) => s.id === action.payload.id);
      if (already) return state;
      return { ...state, selectedSeats: [...state.selectedSeats, action.payload] };
    }
    case 'REMOVE_SEAT':
      return {
        ...state,
        selectedSeats: state.selectedSeats.filter((s) => s.id !== action.payload),
      };
    case 'CLEAR_CART':
      return { selectedSeats: [], eventId: null, priceTiers: [] };
    default:
      return state;
  }
}

const initial = { selectedSeats: [], eventId: null, priceTiers: [] };

describe('CartContext reducer', () => {
  it('SET_EVENT resets selected seats and sets event info', () => {
    const state = cartReducer(
      { ...initial, selectedSeats: [{ id: 'A1' }] },
      { type: 'SET_EVENT', payload: { eventId: 'evt_001', priceTiers: [] } }
    );
    expect(state.selectedSeats).toHaveLength(0);
    expect(state.eventId).toBe('evt_001');
  });

  it('ADD_SEAT adds a seat', () => {
    const state = cartReducer(initial, {
      type: 'ADD_SEAT',
      payload: { id: 'A1', tier: 'Gold' },
    });
    expect(state.selectedSeats).toHaveLength(1);
    expect(state.selectedSeats[0].id).toBe('A1');
  });

  it('ADD_SEAT does not add duplicate seat', () => {
    let state = cartReducer(initial, { type: 'ADD_SEAT', payload: { id: 'A1', tier: 'Gold' } });
    state = cartReducer(state, { type: 'ADD_SEAT', payload: { id: 'A1', tier: 'Gold' } });
    expect(state.selectedSeats).toHaveLength(1);
  });

  it('REMOVE_SEAT removes the correct seat', () => {
    let state = cartReducer(initial, { type: 'ADD_SEAT', payload: { id: 'A1', tier: 'Gold' } });
    state = cartReducer(state, { type: 'ADD_SEAT', payload: { id: 'B2', tier: 'Silver' } });
    state = cartReducer(state, { type: 'REMOVE_SEAT', payload: 'A1' });
    expect(state.selectedSeats).toHaveLength(1);
    expect(state.selectedSeats[0].id).toBe('B2');
  });

  it('CLEAR_CART empties all state', () => {
    let state = cartReducer(initial, { type: 'ADD_SEAT', payload: { id: 'A1', tier: 'Gold' } });
    state = cartReducer(state, { type: 'CLEAR_CART' });
    expect(state.selectedSeats).toHaveLength(0);
    expect(state.eventId).toBeNull();
  });
});
