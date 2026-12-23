const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Droits administrateur requis.",
    });
  }
  return next();
};

module.exports = requireAdmin;
