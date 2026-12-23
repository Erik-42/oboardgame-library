const sequelize = require("sequelize");
const db = require("../db/db.js");
const { DataTypes } = sequelize;

const Note = db.define(
  "note",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    boardgame_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 10 },
    },
    comment: {
      type: DataTypes.TEXT,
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
    tableName: "note",
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      {
        unique: true,
        fields: ["user_id", "boardgame_id"],
      },
    ],
  }
);

module.exports = Note;
