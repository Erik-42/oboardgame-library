import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../reducers/user_reducer";
import libraryReducer from "../reducers/library_reducer";

const store = configureStore({
  reducer: {
    user: userReducer,
    library: libraryReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;
