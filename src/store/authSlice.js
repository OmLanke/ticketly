import { createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearEventsCache } from '../services/eventsCacheService';
import { cancelAllReminders } from '../services/notificationsService';

const initialState = {
  user: null,
  isLoggedIn: false,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isLoggedIn = true;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      state.isLoggedIn = false;
    },
    restoreSession(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isLoggedIn = true;
    },
  },
});

export const { loginSuccess, logout, restoreSession } = authSlice.actions;

// Thunk: persist session to AsyncStorage after login
export const loginAndPersist = (userData) => async (dispatch) => {
  dispatch(loginSuccess(userData));
  await AsyncStorage.setItem('user_session', JSON.stringify(userData));
};

// Thunk: clear session from AsyncStorage on logout
export const logoutAndClear = () => async (dispatch) => {
  dispatch(logout());
  await AsyncStorage.removeItem('user_session');
  clearEventsCache().catch(() => {});
  cancelAllReminders().catch(() => {});
};

export default authSlice.reducer;
