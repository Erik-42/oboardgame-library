const VALID_STATUSES = ["possédé", "souhaité", "emprunté", "joué"];

const STATUS_ALIASES = {
  owned: "possédé",
  wanted: "souhaité",
  wished: "souhaité",
  borrowed: "emprunté",
  played: "joué",
  possédé: "possédé",
  souhaité: "souhaité",
  emprunté: "emprunté",
  joué: "joué",
};

const normalizeStatus = (status) => {
  if (!status) return "possédé";
  if (STATUS_ALIASES[status]) return STATUS_ALIASES[status];
  const key = String(status).trim().toLowerCase();
  if (STATUS_ALIASES[key]) return STATUS_ALIASES[key];
  return status;
};

const isValidStatus = (status) => VALID_STATUSES.includes(status);

module.exports = {
  VALID_STATUSES,
  STATUS_ALIASES,
  normalizeStatus,
  isValidStatus,
};
