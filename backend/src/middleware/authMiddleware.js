import { User } from "../models/index.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { ApiError, asyncHandler } from "./errorMiddleware.js";

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Missing or invalid Authorization header");
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, "Account not found for token");
  }

  req.user = user;
  next();
});
