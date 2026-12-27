export const BASE_URL = (process.env.REACT_APP_API_URL || "").replace(
  /\/$/,
  ""
);
export const USERS_URL = "/api/users";
export const RESERVATIONS_URL = "/api/reservations";
export const TABLES_URL = "/api/tables";
export const MENUS_URL = "/api/menus";
