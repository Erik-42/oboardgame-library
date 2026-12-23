const sequelize = require("sequelize");
const db = require("../db/db.js");
const { DataTypes } = sequelize;

const Boardgame = db.define(
    "boardgame",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        player_min: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        player_max: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        time: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        age: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        type: {
            type: DataTypes.ENUM("Dés", "Cartes", "Plateau"),
            allowNull: false,
        },
        bgg_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            unique: true,
        },
        source: {
            type: DataTypes.STRING(32),
            allowNull: false,
            defaultValue: "local",
        },
        external_id: {
            type: DataTypes.STRING(64),
            allowNull: true,
        },
        external_url: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        description_full: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        image: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        thumbnail: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        min_players: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        max_players: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        time: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        age: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        yearpublished: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        type: {
            type: DataTypes.ENUM("Dés", "Cartes", "Plateau"),
            allowNull: false,
        },
        categories: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: [],
        },
        mechanics: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: [],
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
        tableName: "boardgame",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

module.exports = Boardgame;
