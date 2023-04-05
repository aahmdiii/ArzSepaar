/* eslint-disable no-param-reassign */
import { createSlice } from '@reduxjs/toolkit';

// ------------------------------------
// Constants
// ------------------------------------

const initialState = {
  errorScreen: 0,
};

// ------------------------------------
// Slice
// ------------------------------------

const tempSlice = createSlice({
  name: 'temp',
  initialState,
  reducers: {
    setError: (state, { payload }) => {
      state.errorScreen = payload;
    },
  },
});

export const { action } = tempSlice;
export const { setError } = tempSlice.actions;

export default tempSlice.reducer;
