const User = require('./userModel');
const Boardgame = require('./boardgameModel');
const UserLibrary = require('./userLibraryModel');
const PasswordResetToken = require('./passwordResetToken');

// Relation: Un utilisateur a plusieurs entrées dans la bibliothèque (un jeu par entrée)
User.hasMany(UserLibrary, {
    foreignKey: 'user_id',
    as: 'libraryEntries',
    onDelete: 'CASCADE' // Si un utilisateur est supprimé, ses entrées de bibliothèque le sont aussi
});
UserLibrary.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user'
});

// Relation: Un jeu peut être dans plusieurs bibliothèques
Boardgame.hasMany(UserLibrary, {
    foreignKey: 'boardgame_id',
    as: 'userLibraries',
    onDelete: 'CASCADE' // Si un jeu est supprimé, il est retiré de toutes les bibliothèques
});
UserLibrary.belongsTo(Boardgame, {
    foreignKey: 'boardgame_id',
    as: 'boardgame'
});

// Relation entre User et PasswordResetToken
User.hasMany(PasswordResetToken, {
    foreignKey: 'user_id',
    as: 'passwordResetTokens',
    onDelete: 'CASCADE',
});
PasswordResetToken.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
});

// Exporter tous les modèles pour qu'ils soient disponibles dans l'application
module.exports = { 
    User, 
    Boardgame, 
    UserLibrary, 
    PasswordResetToken 
};