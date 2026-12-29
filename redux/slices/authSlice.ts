import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
export type Admin = { id: string; email: string; type: "super_admin" };
const slice = createSlice({
  name: "auth",
  initialState: { admin: null as Admin | null, authenticated: false },
  reducers: {
    signedIn(state, action: PayloadAction<Admin>) {
      state.admin = action.payload;
      state.authenticated = true;
    },
  },
});
export const { signedIn } = slice.actions;
export default slice.reducer;
