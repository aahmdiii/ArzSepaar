/* eslint-disable no-param-reassign */
import { createSlice } from "@reduxjs/toolkit";

// ------------------------------------
// Constants
// ------------------------------------

const initialState = {
  defaultShop: "",
  allShops: [],
};

// ------------------------------------
// Slice
// ------------------------------------

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setDefault: (state, { payload }) => {
      state.defaultShop = payload;
    },
    setShops: (state, { payload }) => {
      state.allShops = payload;
    },
  },
});

export const { action } = appSlice;
export const { setDefault, setShops } = appSlice.actions;

export default appSlice.reducer;
