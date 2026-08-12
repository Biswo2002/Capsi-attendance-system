import { configureStore } from '@reduxjs/toolkit';
import attendanceReducer from './slices/attendanceSlice';
import locationReducer from './slices/locationSlice';
import officeReducer from './slices/officeSlice';

export const store = configureStore({
  reducer: {
    attendance: attendanceReducer,
    location: locationReducer,
    office: officeReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
