const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Runs before protected routes. Checks the token and sets req.user
module.exports = async function auth(req, res, next) {
  try {
    // The header looks like: Authorization: Bearer eyJhbGciOi...
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");

    if (type !== "Bearer" || !token) {
      return res.status(401).json({ error: "Login required" });
    }

    // Throws an error if the token is fake, changed, or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Make sure this user still exists in the database
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ error: "Login required" });

    req.user = user; // now req.user.id works in every protected route
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};