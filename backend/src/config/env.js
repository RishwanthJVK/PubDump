const dotenv = require("dotenv");

dotenv.config();

const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  dbUser: process.env.DB_USER,
  dbPassword: process.env.DB_PASSWORD,
  dbConnectString: process.env.DB_CONNECT_STRING,
  dbPoolMin: Number(process.env.DB_POOL_MIN || 1),
  dbPoolMax: Number(process.env.DB_POOL_MAX || 10),
  dbPoolIncrement: Number(process.env.DB_POOL_INCREMENT || 1),
  jwtSecret: process.env.JWT_SECRET || "supersecretkey123",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
};

module.exports = env;
