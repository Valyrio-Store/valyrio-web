import { createTheme } from "@mui/material/styles";
import { esES } from "@mui/material/locale";

/**
 * Tema MUI del admin (diálogos, paneles laterales y los formularios de producto).
 * Mismos valores que las variables --a-* de admin.css: neutros, IBM Plex Sans, radios pequeños.
 * Hay una paleta por modo (claro / oscuro); ver src/lib/color-mode.js.
 */
export const PALETTES = {
  light: {
    text: "#1a1a1a",
    text2: "#55554f",
    text3: "#85847d",
    bg: "#f6f6f4",
    surface: "#ffffff",
    subtle: "#fafaf9",
    hover: "#f3f3f1",
    border: "#e4e3df",
    borderStrong: "#cfcdc7",
    bar: "#3f3f3a",
    onPrimary: "#ffffff",
    ok: "#15803d",
    warn: "#b45309",
    bad: "#b91c1c",
  },
  dark: {
    text: "#ecebe7",
    text2: "#a8a7a0",
    text3: "#7c7b74",
    bg: "#121211",
    surface: "#1a1a19",
    subtle: "#171716",
    hover: "#242422",
    border: "#2c2c2a",
    borderStrong: "#42413d",
    bar: "#b9b8b0",
    onPrimary: "#121211",
    ok: "#5ccf8b",
    warn: "#f0b35a",
    bad: "#f47a7a",
  },
};

/** Paleta clara (compatibilidad con código que importaba los colores fijos). */
export const C = PALETTES.light;

const FONT = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const themes = {};

/** Tema MUI para el modo dado ("light" | "dark"). Se crea una sola vez por modo. */
export function getAdminTheme(mode = "light") {
  if (themes[mode]) return themes[mode];
  const P = PALETTES[mode] ?? PALETTES.light;
  themes[mode] = createTheme(
    {
      palette: {
        mode,
        primary: { main: P.text, contrastText: P.onPrimary },
        secondary: { main: P.text2 },
        background: { default: P.bg, paper: P.surface },
        text: { primary: P.text, secondary: P.text2 },
        divider: P.border,
        action: { hover: P.hover },
        success: { main: P.ok },
        warning: { main: P.warn },
        error: { main: P.bad },
      },
      shape: { borderRadius: 6 },
      typography: {
        fontFamily: FONT,
        fontSize: 14,
        h4: { fontWeight: 600, fontSize: "1.375rem" },
        h5: { fontWeight: 600, fontSize: "1.125rem" },
        h6: { fontWeight: 600, fontSize: "0.9375rem" },
        button: { textTransform: "none", fontWeight: 500 },
      },
      components: {
        MuiCssBaseline: { styleOverrides: { body: { backgroundColor: P.bg } } },
        MuiButton: { defaultProps: { disableElevation: true } },
        MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none" } } },
        MuiDialog: {
          styleOverrides: {
            paper: {
              borderRadius: 8,
              border: `1px solid ${P.border}`,
              boxShadow: mode === "dark" ? "0 20px 50px -12px rgb(0 0 0 / 0.7)" : "0 20px 50px -12px rgb(0 0 0 / 0.25)",
            },
          },
        },
        MuiDialogTitle: { styleOverrides: { root: { fontSize: "1rem", fontWeight: 600 } } },
        MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 500 } } },
        MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: P.surface } } },
        MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: P.text, color: P.onPrimary, fontSize: 12 } } },
      },
    },
    esES
  );
  return themes[mode];
}

export const adminTheme = getAdminTheme("light");
