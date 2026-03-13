const express = require("express");
const passport = require("../services/passport");
const { signToken } = require("../services/jwt");

const router = express.Router();

router.get("/google", (req, res, next) => {
  const role = req.query.role === "admin" ? "admin" : "resident";
  passport.authenticate("google", {
    scope: ["profile", "email"],
    state: role,
    session: false
  })(req, res, next);
});

router.get("/google/callback", (req, res, next) => {
  const base = process.env.FRONTEND_URL || "http://localhost:3000";
  passport.authenticate("google", { failureRedirect: `${base}/oauth/callback?error=oauth_failed`, session: false })(req, res, next);
}, (req, res) => {
  const role = req.query.state === "admin" ? "admin" : "resident";
  const base = process.env.FRONTEND_URL || "http://localhost:3000";
  if (role === "admin" && req.user.role !== "admin") {
    return res.redirect(`${base}/oauth/callback?error=not_admin`);
  }

  const token = signToken(req.user);
  res.redirect(`${base}/oauth/callback?token=${token}`);
});

module.exports = router;
