const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController.js");
const userController = require("../controllers/userController.js");
const boardgameController = require("../controllers/boardgameController.js");
const libraryController = require("../controllers/libraryController.js");
const contactController = require("../controllers/contactController.js");
const noteController = require("../controllers/noteController.js");
const asyncHandler = require("../middleware/asyncHandler");
const requireAdmin = require("../middleware/requireAdmin");
const {
  createLoginRateLimiter,
  createLoginEmailRateLimiter,
  createSensitiveRateLimiter,
  createForgotEmailRateLimiter,
  createRegisterEmailRateLimiter,
} = require("../middleware/rateLimit");

const auth = asyncHandler(authController.authorize);
const loginRateLimiter = createLoginRateLimiter();
const loginEmailRateLimiter = createLoginEmailRateLimiter();
const registerRateLimiter = createSensitiveRateLimiter();
const registerEmailRateLimiter = createRegisterEmailRateLimiter();
const contactRateLimiter = createSensitiveRateLimiter();
const forgotPasswordRateLimiter = createSensitiveRateLimiter();
const forgotPasswordEmailRateLimiter = createForgotEmailRateLimiter();
const resetPasswordRateLimiter = createSensitiveRateLimiter();
const boardgameRateLimiter = createSensitiveRateLimiter();
const libraryRateLimiter = createSensitiveRateLimiter();

router.post(
  "/login",
  loginRateLimiter,
  loginEmailRateLimiter,
  asyncHandler(authController.login)
);
router.post("/logout", asyncHandler(authController.logout));

router.get("/users", auth, requireAdmin, asyncHandler(userController.read));
router.get("/user", asyncHandler(userController.session));
router.post("/registerUser", registerRateLimiter, registerEmailRateLimiter, asyncHandler(userController.create));

router.put("/updatePassword", auth, asyncHandler(userController.updatePassword));
router.delete("/deleteAccount", auth, asyncHandler(userController.deleteAccount));
router.put(
  "/updatePassword/:token",
  resetPasswordRateLimiter,
  asyncHandler(userController.updatePasswordIfForgot)
);

// BOARDGAME (lecture publique + import BGG)
router.get("/boardgame/sources", asyncHandler(boardgameController.listSources));
router.get("/boardgame/random", asyncHandler(boardgameController.random));
router.get("/boardgame/bgg/:bggId", asyncHandler(boardgameController.readOneByBggId));
router.get("/boardgame/:id", asyncHandler(boardgameController.readOne));
router.get("/boardgame", asyncHandler(boardgameController.read));
router.post("/boardgame/import", auth, boardgameRateLimiter, asyncHandler(boardgameController.importFromBgg));
router.post("/boardgame/create", auth, boardgameRateLimiter, asyncHandler(boardgameController.create));
router.put(
  "/boardgame/update/:id",
  auth,
  requireAdmin,
  boardgameRateLimiter,
  asyncHandler(boardgameController.update)
);
router.delete(
  "/boardgame/delete/:id",
  auth,
  requireAdmin,
  boardgameRateLimiter,
  asyncHandler(boardgameController.delete)
);

// LIBRARY
router.get("/library", auth, asyncHandler(libraryController.getLibrary));
router.get("/library/wishlist", auth, asyncHandler(libraryController.getWishlist));
router.post("/library", auth, libraryRateLimiter, asyncHandler(libraryController.addGameToLibrary));
router.put(
  "/library/:library_entry_id",
  auth,
  libraryRateLimiter,
  asyncHandler(libraryController.updateGameStatus)
);
router.patch(
  "/library/:library_entry_id",
  auth,
  libraryRateLimiter,
  asyncHandler(libraryController.updateGameStatus)
);
router.delete(
  "/library/:library_entry_id",
  auth,
  libraryRateLimiter,
  asyncHandler(libraryController.removeGameFromLibrary)
);

// NOTES
router.get("/notes", auth, asyncHandler(noteController.listForUser));
router.get("/notes/:boardgameId", auth, asyncHandler(noteController.getByBoardgame));
router.put("/notes/:boardgameId", auth, asyncHandler(noteController.upsert));
router.delete("/notes/:boardgameId", auth, asyncHandler(noteController.remove));

// CONTACT
router.post("/contact", contactRateLimiter, asyncHandler(contactController.sendContact));
router.post(
  "/forgotPassword",
  forgotPasswordRateLimiter,
  forgotPasswordEmailRateLimiter,
  asyncHandler(contactController.forgotPassword)
);

module.exports = router;
