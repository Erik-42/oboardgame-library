const sequelize = require("sequelize");
const db = require("../db/db.js");
const { DataTypes } = sequelize;

const UserLibrary = db.define(
    "user_library",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'user',
                key: 'id'
            }
        },
        boardgame_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'boardgame',
                key: 'id'
            }
        },
        status: {
            type: DataTypes.ENUM("possédé", "souhaité", "emprunté", "joué"),
            allowNull: false,
            defaultValue: "possédé",
        },
        borrower_name: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        borrowed_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        return_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        created_at: {
            field: "created_at",
            type: DataTypes.DATE,
            allowNull: false,
        },
        updated_at: {
            field: "updated_at",
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        tableName: "user_library",
        createdAt: "created_at",
        updatedAt: "updated_at",
        freezeTableName: true,
        indexes: [
            {
                unique: true,
                fields: ["user_id", "boardgame_id"],
            },
        ],
    }
);

module.exports = UserLibrary;
