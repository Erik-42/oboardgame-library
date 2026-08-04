const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController.js");
const userController = require("../controllers/userController.js");
const boardgameController = require("../controllers/boardgameController.js");
const libraryController = require("../controllers/libraryController.js");
const contactController = require("../controllers/contactController.js");
const mockAuth = require("../middleware/mockAuth");

// Mock auth uniquement si USE_MOCK_AUTH=true (jamais via NODE_ENV seul)
const auth =
  process.env.USE_MOCK_AUTH === "true"
    ? mockAuth
    : authController.authorize;

// LOGIN / LOGOUT
router.post("/login", authController.login);
router.post("/logout", authController.logout);

// USER
router.get("/users", auth, userController.read);
router.get("/user", auth, userController.fetchUser);
router.post("/registerUser", userController.create);

router.put("/updatePassword", auth, userController.updatePassword);
router.delete("/deleteAccount", auth, userController.deleteAccount);
router.put("/updatePassword/:token", userController.updatePasswordIfForgot);
router.put("/validateAccount", auth, userController.validateAccount);

// BOARDGAME (lecture publique pour catalogue / recherche)
router.get("/boardgame", boardgameController.read);
router.post("/boardgame/create", auth, boardgameController.create);
router.put("/boardgame/update/:id", auth, boardgameController.update);
router.delete("/boardgame/delete/:id", auth, boardgameController.delete);

// LIBRARY
router.get("/library", auth, libraryController.getLibrary);
router.post("/library", auth, libraryController.addGameToLibrary);
router.put("/library/:library_entry_id", auth, libraryController.updateGameStatus);
router.patch("/library/:library_entry_id", auth, libraryController.updateGameStatus);
router.delete("/library/:library_entry_id", auth, libraryController.removeGameFromLibrary);

// CONTACT
router.post("/forgotPassword", contactController.forgotPassword);

module.exports = router;
