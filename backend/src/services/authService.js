const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/oracle");
const env = require("../config/env");
const ApiError = require("../utils/apiError");

const login = async (email, password) => {
  try {
    const result = await db.execute(
      "SELECT * FROM app_user WHERE email = :email",
      { email },
      { outFormat: db.oracledb.OUT_FORMAT_OBJECT }
    );

    const user = result.rows[0];
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, user.PASSWORD_HASH);
    if (!isMatch) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = jwt.sign({ id: user.USER_ID, role: user.ROLE }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn,
    });

    return {
      user: {
        id: user.USER_ID,
        username: user.USERNAME,
        email: user.EMAIL,
        role: user.ROLE,
      },
      token,
    };
  } catch (error) {
    if (error.message.includes("ORA-28000")) {
      throw new ApiError(503, "Database account is locked. Please contact your administrator.");
    }
    throw error;
  }
};

const signup = async (username, email, password) => {
  try {
    // Check if user already exists
    const existingUser = await db.execute(
      "SELECT 1 FROM app_user WHERE email = :email OR username = :username",
      { email, username }
    );

    if (existingUser.rows.length > 0) {
      throw new ApiError(400, "Email or username already in use");
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    await db.execute(
      "INSERT INTO app_user (username, email, password_hash) VALUES (:username, :email, :passwordHash)",
      { username, email, passwordHash },
      { autoCommit: true }
    );

    return login(email, password);
  } catch (error) {
    if (error.message.includes("ORA-28000")) {
      throw new ApiError(503, "Database account is locked. Please contact your administrator or unlock the account using 'ALTER USER system ACCOUNT UNLOCK;'.");
    }
    throw error;
  }
};

module.exports = {
  login,
  signup,
};
