import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ISessionUser } from "@/types";

// Tokens live in cookies (utils/authStorage.ts). The slice only caches who is signed in;
// GET /auth/me (ProtectedRoute) is the source of truth and refreshes it on every app load.
interface IAuthState {
  userInfo: ISessionUser | null;
}

const initialState: IAuthState = {
  userInfo: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUserInfo: (state, action: PayloadAction<ISessionUser | null>) => {
      state.userInfo = action.payload;
    },
    clearAuth: (state) => {
      state.userInfo = null;
    },
  },
});

export const { setUserInfo, clearAuth } = authSlice.actions;
export const selectUser = (state: { auth: IAuthState }) => state.auth.userInfo;
export default authSlice.reducer;
