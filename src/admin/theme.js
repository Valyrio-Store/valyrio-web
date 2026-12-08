import { createTheme } from "@mui/material/styles";
import { esES } from "@mui/material/locale";

/**
 * Tema MUI del admin (diálogos, paneles laterales y los formularios de producto).
 * Mismos valores que las variables --a-* de admin.css: neutros, IBM Plex Sans, radios pequeños.
 */
export const C = {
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
};

const FONT = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const adminTheme = createTheme(
  {
    palette: {
      primary: { main: C.text, contrastText: "#fff" },
      secondary: { main: C.text2 },
      background: { default: C.bg, paper: C.surface },
      text: { primary: C.text, secondary: C.text2 },
      divider: C.border,
      success: { main: "#15803d" },
      warning: { main: "#b45309" },
      error: { main: "#b91c1c" },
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
      MuiCssBaseline: { styleOverrides: { body: { backgroundColor: C.bg } } },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none" } } },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 8, border: `1px solid ${C.border}`, boxShadow: "0 20px 50px -12px rgb(0 0 0 / 0.25)" },
        },
      },
      MuiDialogTitle: { styleOverrides: { root: { fontSize: "1rem", fontWeight: 600 } } },
      MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 500 } } },
      MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: "#fff" } } },
      MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: C.text, fontSize: 12 } } },
    },
  },
  esES
);
