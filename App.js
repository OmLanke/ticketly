import 'react-native-gesture-handler';
import React from 'react';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store } from './src/store';
import { CartProvider } from './src/context/CartContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#EFD8BB' }}>
      <Provider store={store}>
        <CartProvider>
          <AppNavigator />
        </CartProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
