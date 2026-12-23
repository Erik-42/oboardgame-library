const sequelize =require( "sequelize");
const db = require("../db/db.js");
const User = require("./userModel.js");

const { DataTypes } = sequelize;

const PasswordResetToken = db.define("passwordResetTokens", {
    id : {
        type : DataTypes.INTEGER,
        primaryKey : true,
        autoIncrement : true,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key:'id'
        },
    },
    token: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true,
    },
    expiration: {
        type: DataTypes.DATE,
        allowNull :false,
    },
},{ 
    timestamps: false
 });

module.exports = PasswordResetToken;