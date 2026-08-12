import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { GeoCoordinates } from '$/utils/geo';

export type LocationStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'denied'
  | 'blocked'
  | 'provider_disabled'
  | 'error';

export type LocationState = {
  coords: GeoCoordinates | null;
  status: LocationStatus;
  error: string | null;
};

const initialState: LocationState = {
  coords: null,
  status: 'idle',
  error: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setLocationStatus: (state, action: PayloadAction<LocationStatus>) => {
      state.status = action.payload;
    },
    setLocationCoords: (state, action: PayloadAction<GeoCoordinates>) => {
      state.coords = action.payload;
      state.status = 'success';
      state.error = null;
    },
    setLocationError: (
      state,
      action: PayloadAction<{ status: LocationStatus; error: string | null }>,
    ) => {
      state.status = action.payload.status;
      state.error = action.payload.error;
    },
  },
});

export const { setLocationStatus, setLocationCoords, setLocationError } =
  locationSlice.actions;

export const selectLocation = (s: { location: LocationState }) => s.location;

export default locationSlice.reducer;
