import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET || "development-secret";

export function signSession(payload) {
  return jwt.sign(payload, jwtSecret, {
    expiresIn: "7d"
  });
}

export function verifySession(token) {
  return jwt.verify(token, jwtSecret);
}
