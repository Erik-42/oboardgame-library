/**
 * Retire le mot de passe et ne garde que les champs exposables.
 */
const toSafeUser = (user) => {
  const raw = user?.dataValues ? user.dataValues : user;
  if (!raw) return null;

  const safe = {
    id: raw.id,
    email: raw.email,
    pseudo: raw.pseudo,
    check: raw.check,
  };

  if (raw.role !== undefined) safe.role = raw.role;
  if (raw.created_at !== undefined) safe.created_at = raw.created_at;
  if (raw.updated_at !== undefined) safe.updated_at = raw.updated_at;

  return safe;
};

module.exports = { toSafeUser };
