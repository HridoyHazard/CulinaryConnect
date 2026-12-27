import jwt from "jsonwebtoken";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || "strict",
  path: "/",
});

const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  res.cookie("jwt", token, {
    ...getCookieOptions(),
    maxAge: THIRTY_DAYS_MS,
  });
};

const clearAuthCookie = (res) => {
  res.clearCookie("jwt", getCookieOptions());
};

export { generateToken, clearAuthCookie };
