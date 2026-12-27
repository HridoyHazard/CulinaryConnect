import { createSlice } from "@reduxjs/toolkit";

const normalizeUser = (value) => {
  const user = value?.user ?? value;
  if (!user?._id) return null;

  return {
    _id: user._id,
    name: user.name || "",
    email: user.email || "",
    isAdmin: Boolean(user.isAdmin),
  };
};

const getStoredUser = () => {
  try {
    const stored = localStorage.getItem("userInfo");
    return stored ? normalizeUser(JSON.parse(stored)) : null;
  } catch {
    localStorage.removeItem("userInfo");
    return null;
  }
};

const authSlice = createSlice({
  name: "auth",
  initialState: {
    userInfo: getStoredUser(),
  },
  reducers: {
    setCredentials: (state, action) => {
      const user = normalizeUser(action.payload);
      state.userInfo = user;

      if (user) {
        localStorage.setItem("userInfo", JSON.stringify(user));
      } else {
        localStorage.removeItem("userInfo");
      }
    },
    logout: (state) => {
      state.userInfo = null;
      localStorage.removeItem("userInfo");
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
