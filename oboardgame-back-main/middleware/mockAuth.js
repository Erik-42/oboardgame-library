// Middleware pour simuler un utilisateur connecté pendant le développement
const mockAuth = (req, res, next) => {
  // En mode développement, on force l'utilisateur avec l'ID 1
  const userId = 1;
  
  // Création d'un utilisateur par défaut
  req.user = {
    id: userId,
    pseudo: 'developpeur',
    email: 'developpeur@example.com',
    role: 'admin'
  };
  
  // Ajout du token dans les en-têtes pour la compatibilité avec le frontend
  res.setHeader('Authorization', 'Bearer mock-jwt-token-for-development');
  
  // Ajouter l'utilisateur à la réponse pour le frontend
  if (req.originalUrl === '/api/login' && req.method === 'POST') {
    const originalJson = res.json;
    res.json = function(data) {
      data.user = req.user;
      originalJson.call(this, data);
    };
  }
  
  next();
};

module.exports = mockAuth;
