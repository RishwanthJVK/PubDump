const oracledb = require("oracledb");
const env = require("../config/env");

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = false;

let pool;

async function initializePool() {
  if (pool) {
    return pool;
  }

  pool = await oracledb.createPool({
    user: env.dbUser,
    password: env.dbPassword,
    connectString: env.dbConnectString,
    poolMin: env.dbPoolMin,
    poolMax: env.dbPoolMax,
    poolIncrement: env.dbPoolIncrement,
  });

  return pool;
}

async function closePool() {
  if (pool) {
    await pool.close(10);
    pool = null;
  }
}

async function getConnection() {
  if (!pool) {
    await initializePool();
  }

  return pool.getConnection();
}

async function execute(sql, binds = {}, options = {}) {
  const connection = await getConnection();

  try {
    const result = await connection.execute(sql, binds, {
      autoCommit: false,
      ...options,
    });

    if (options.autoCommit) {
      await connection.commit();
    }

    return result;
  } catch (error) {
    console.error("Oracle Execution Error:", error.message);
    if (options.autoCommit) {
      await connection.rollback();
    }
    throw error;
  } finally {
    await connection.close();
  }
}

module.exports = {
  closePool,
  execute,
  getConnection,
  initializePool,
  oracledb,
};
