const User = require('./userModel');
const Boardgame = require('./boardgameModel');
const UserLibrary = require('./userLibraryModel');
const PasswordResetToken = require('./passwordResetToken');
const Note = require('./noteModel');

User.hasMany(UserLibrary, {
    foreignKey: 'user_id',
    as: 'libraryEntries',
    onDelete: 'CASCADE'
});
UserLibrary.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

Boardgame.hasMany(UserLibrary, {
    foreignKey: 'boardgame_id',
    as: 'userLibraries',
    onDelete: 'CASCADE'
});
UserLibrary.belongsTo(Boardgame, {
    foreignKey: 'boardgame_id',
    as: 'boardgame'
});

User.hasMany(PasswordResetToken, {
    foreignKey: 'user_id',
    as: 'passwordResetTokens',
    onDelete: 'CASCADE',
});
PasswordResetToken.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

User.hasMany(Note, {
    foreignKey: 'user_id',
    as: 'notes',
    onDelete: 'CASCADE',
});
Note.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});
Boardgame.hasMany(Note, {
    foreignKey: 'boardgame_id',
    as: 'notes',
    onDelete: 'CASCADE',
});
Note.belongsTo(Boardgame, {
    foreignKey: 'boardgame_id',
    as: 'boardgame',
});

module.exports = {
    User,
    Boardgame,
    UserLibrary,
    PasswordResetToken,
    Note,
};
