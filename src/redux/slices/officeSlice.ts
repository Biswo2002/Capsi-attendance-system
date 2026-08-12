import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { LocationConfig, type OfficeLocation } from '$/configs/config';

export type OfficeState = {
  office: OfficeLocation;
  usingOverride: boolean;
};

const initialState: OfficeState = {
  office: LocationConfig.OFFICE,
  usingOverride: false,
};

const officeSlice = createSlice({
  name: 'office',
  initialState,
  reducers: {
    setOffice: (state, action: PayloadAction<OfficeLocation>) => {
      state.office = action.payload;
      state.usingOverride = true;
    },
    resetOffice: state => {
      state.office = LocationConfig.OFFICE;
      state.usingOverride = false;
    },
  },
});

export const { setOffice, resetOffice } = officeSlice.actions;
export const selectOffice = (s: { office: OfficeState }) => s.office.office;
export const selectUsingOfficeOverride = (s: { office: OfficeState }) =>
  s.office.usingOverride;

export default officeSlice.reducer;
