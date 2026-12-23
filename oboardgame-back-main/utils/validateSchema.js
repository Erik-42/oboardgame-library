const REQUIRED_USER_COLUMNS = ["role", "token_version"];

const validateSchema = async (db) => {
  const columns = await db.getQueryInterface().describeTable("user");
  const missing = REQUIRED_USER_COLUMNS.filter((column) => !columns[column]);

  if (missing.length) {
    const error = new Error(
      `Schéma de base obsolète (${missing.join(", ")}). Appliquez npm run migrate:p0 avant de démarrer l'API.`
    );
    error.code = "DB_SCHEMA_OUTDATED";
    throw error;
  }

  return true;
};

module.exports = validateSchema;
