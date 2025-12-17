import oracledb from 'oracledb';
import process from 'process';

// Configure OracleDB to use Thick mode if necessary, or Thin mode by default
// oracledb.initOracleClient({ libDir: 'C:\\oracle\\instantclient_19_8' }); // Uncomment and adjust if using Thick mode

async function connectOracleDB() {
  try {
    // Create a connection pool
    await oracledb.createPool({
      user: process.env.ORACLE_USER,
      password: process.env.ORACLE_PASSWORD,
      connectString: process.env.ORACLE_CONNECTION_STRING,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 2
    });
    console.log('OracleDB Connection Pool Created Successfully');
  } catch (err) {
    console.error('OracleDB Connection Error:', err.message);
  }
}

async function getConnection() {
  try {
    return await oracledb.getConnection();
  } catch (err) {
    console.error('Error getting connection from pool:', err);
    throw err;
  }
}

export default connectOracleDB;
export { getConnection };
