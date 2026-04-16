import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getEvents, getEventById } from '../services/eventsService';
import { getCachedEvents, setCachedEvents } from '../services/eventsCacheService';

// ─── Thunks (declared first so the slice's extraReducers can reference them) ──

/**
 * fetchEvents — stale-while-revalidate:
 *   1. Read SQLite cache → dispatch hydrateFromCache (instant render).
 *   2. Fetch from network → update store + write cache.
 */
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (filters = {}, { dispatch, rejectWithValue }) => {
    // Step 1: seed from cache
    try {
      const cached = await getCachedEvents();
      if (cached.length > 0) {
        dispatch(eventsSlice.actions.hydrateFromCache(cached));
      }
    } catch (_) {
      // cache read failure is non-fatal
    }

    // Step 2: network fetch
    try {
      const fresh = await getEvents(filters);
      // Step 3: write-back (fire-and-forget)
      setCachedEvents(fresh).catch(() => {});
      return fresh;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchEventById = createAsyncThunk(
  'events/fetchEventById',
  async (id, { rejectWithValue }) => {
    try {
      return await getEventById(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const eventsSlice = createSlice({
  name: 'events',
  initialState: {
    list: [],
    selectedEvent: null,
    loading: false,
    error: null,
    searchQuery: '',
    activeCategory: 'all',
  },
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setActiveCategory(state, action) {
      state.activeCategory = action.payload;
    },
    clearSelectedEvent(state) {
      state.selectedEvent = null;
    },
    /**
     * Seeded from SQLite before the network response arrives.
     * Only populates if the list is currently empty to avoid overwriting
     * a category-filtered view.
     */
    hydrateFromCache(state, action) {
      if (state.list.length === 0) {
        state.list = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
        // Do NOT clear list — cached data must stay visible while refreshing
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        // Keep cached list visible; just surface the error
        state.error = action.payload;
      })
      .addCase(fetchEventById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedEvent = action.payload;
      })
      .addCase(fetchEventById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// ─── Exports ─────────────────────────────────────────────────────────────────

export const { setSearchQuery, setActiveCategory, clearSelectedEvent, hydrateFromCache } =
  eventsSlice.actions;

export default eventsSlice.reducer;
