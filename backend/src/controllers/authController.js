const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  res.json(result);
});

const signup = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;
  const result = await authService.signup(username, email, password);
  res.status(201).json(result);
});

module.exports = {
  login,
  signup,
};
