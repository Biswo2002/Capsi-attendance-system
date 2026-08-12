import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AttendanceRecord } from '$/types/attendance';

export type AttendanceState = {
  records: AttendanceRecord[];
  hydrated: boolean;
};

const initialState: AttendanceState = {
  records: [],
  hydrated: false,
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setRecords: (state, action: PayloadAction<AttendanceRecord[]>) => {
      state.records = action.payload;
      state.hydrated = true;
    },
    addRecord: (state, action: PayloadAction<AttendanceRecord>) => {
      state.records = [action.payload, ...state.records];
    },
    clearRecords: state => {
      state.records = [];
    },
  },
});

export const { setRecords, addRecord, clearRecords } = attendanceSlice.actions;
export const selectAttendanceRecords = (s: { attendance: AttendanceState }) =>
  s.attendance.records;
export const selectAttendanceHydrated = (s: { attendance: AttendanceState }) =>
  s.attendance.hydrated;

export default attendanceSlice.reducer;
