const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController.js");
const userController = require("../controllers/userController.js");
const boardgameController = require("../controllers/boardgameController.js");
const libraryController = require("../controllers/libraryController.js");
const contactController = require("../controllers/contactController.js");
const noteController = require("../controllers/noteController.js");
const mockAuth = require("../middleware/mockAuth");

const auth =
  process.env.USE_MOCK_AUTH === "true"
    ? mockAuth
    : authController.authorize;

router.post("/login", authController.login);
router.post("/logout", authController.logout);

router.get("/users", auth, userController.read);
router.get("/user", userController.session);
router.post("/registerUser", userController.create);

router.put("/updatePassword", auth, userController.updatePassword);
router.delete("/deleteAccount", auth, userController.deleteAccount);
router.put("/updatePassword/:token", userController.updatePasswordIfForgot);
router.put("/validateAccount", auth, userController.validateAccount);

// BOARDGAME (lecture publique + import BGG)
router.get("/boardgame/random", boardgameController.random);
router.get("/boardgame/bgg/:bggId", boardgameController.readOneByBggId);
router.get("/boardgame/:id", boardgameController.readOne);
router.get("/boardgame", boardgameController.read);
router.post("/boardgame/import", auth, boardgameController.importFromBgg);
router.post("/boardgame/create", auth, boardgameController.create);
router.put("/boardgame/update/:id", auth, boardgameController.update);
router.delete("/boardgame/delete/:id", auth, boardgameController.delete);

// LIBRARY
router.get("/library", auth, libraryController.getLibrary);
router.post("/library", auth, libraryController.addGameToLibrary);
router.put("/library/:library_entry_id", auth, libraryController.updateGameStatus);
router.patch("/library/:library_entry_id", auth, libraryController.updateGameStatus);
router.delete("/library/:library_entry_id", auth, libraryController.removeGameFromLibrary);

// NOTES
router.get("/notes", auth, noteController.listForUser);
router.get("/notes/:boardgameId", auth, noteController.getByBoardgame);
router.put("/notes/:boardgameId", auth, noteController.upsert);
router.delete("/notes/:boardgameId", auth, noteController.remove);

// CONTACT
router.post("/contact", contactController.sendContact);
router.post("/forgotPassword", contactController.forgotPassword);

module.exports = router;
