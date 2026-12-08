/** Estilos MUI (sx) compartidos por las tarjetas del perfil. */
export const cardSx = {
  border: "1px solid var(--a-border)",
  borderRadius: "8px",
  p: { xs: 1, sm: 3 },
  backgroundColor: "var(--a-surface)",
};

const headerButtonBase = {
  borderRadius: 2,
  p: 0.7,
  cursor: "pointer",
  display: "flex",
  transition: "background 0.2s, color 0.2s",
  width: { xs: "100%", sm: "auto" },
  justifyContent: { xs: "center", sm: "flex-start" },
};

export const headerButtonSx = {
  outline: {
    ...headerButtonBase,
    color: "var(--a-text)",
    border: "1px solid var(--a-border)",
    "&:hover": { background: "var(--a-hover)" },
  },
  primary: {
    ...headerButtonBase,
    color: "var(--a-on-primary)",
    backgroundColor: "var(--a-primary)",
    "&:hover": { backgroundColor: "var(--a-primary-hover)" },
  },
};
