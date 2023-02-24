import { configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import { combineReducers } from "redux";
import { persistReducer } from "redux-persist";
import thunk from "redux-thunk";

import appSlice from "./app.slice";
import tempSlice from "./temp.slice";

const reducers = combineReducers({
  app: appSlice,
  temp: tempSlice,
});

const persistConfig = {
  key: "root",
  storage: storage,
  blacklist: ["temp"],
};

const persistedReducer = persistReducer(persistConfig, reducers);

const store = configureStore({
  reducer: persistedReducer,
  devTools: process.env.NODE_ENV !== "production",
  middleware: [thunk],
});

export default store;
