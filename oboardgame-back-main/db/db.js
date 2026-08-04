const { Sequelize } = require("sequelize");

// Exporte une fonction qui prend la configuration en paramètre
// Cela garantit que les variables d'environnement sont chargées avant la connexion.
module.exports = new Sequelize(process.env.PGDATABASE, process.env.PGUSER, process.env.PGPASSWORD, {
    dialect : 'postgres',
    host : process.env.PGHOST || 'localhost',
    port: process.env.PGPORT || 5433, // Forcer le port 5433 comme valeur par défaut
    logging: false,
    define: {
        charset: 'utf8',
        collate: 'utf8_general_ci',
    }
});