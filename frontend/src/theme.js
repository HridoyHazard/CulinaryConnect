import { createTheme } from "@mui/material/styles";

export const palette = {
  ink: "#20241f",
  inkSoft: "#4f574e",
  cream: "#f6f0e5",
  paper: "#fffdf8",
  tomato: "#9b3b2b",
  tomatoDark: "#76291d",
  forest: "#203a32",
  saffron: "#c88b45",
  sage: "#dfe6dc",
  line: "rgba(32, 36, 31, 0.14)",
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: palette.tomato,
      dark: palette.tomatoDark,
      contrastText: "#ffffff",
    },
    secondary: {
      main: palette.forest,
      contrastText: "#ffffff",
    },
    background: {
      default: palette.cream,
      paper: palette.paper,
    },
    text: {
      primary: palette.ink,
      secondary: palette.inkSoft,
    },
    success: {
      main: "#2f6b4f",
    },
    warning: {
      main: "#b56a1f",
    },
    divider: palette.line,
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 650,
      lineHeight: 1.04,
      letterSpacing: "-0.035em",
    },
    h2: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 650,
      lineHeight: 1.1,
      letterSpacing: "-0.025em",
    },
    h3: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 650,
      lineHeight: 1.15,
      letterSpacing: "-0.02em",
    },
    h4: {
      fontFamily: '"Fraunces", Georgia, serif',
      fontWeight: 650,
      lineHeight: 1.2,
      letterSpacing: "-0.015em",
    },
    h5: {
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
    h6: {
      fontWeight: 700,
    },
    button: {
      fontWeight: 700,
      textTransform: "none",
      letterSpacing: 0,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: palette.cream,
          color: palette.ink,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          minHeight: 44,
          paddingInline: 20,
        },
        sizeLarge: {
          minHeight: 52,
          paddingInline: 26,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          border: `1px solid ${palette.line}`,
          boxShadow: "0 18px 50px rgba(45, 37, 26, 0.07)",
          backgroundImage: "none",
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiTypography: {
      defaultProps: {
        variant: "inherit",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#fffdf8",
          borderRadius: 10,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 18,
          border: `1px solid ${palette.line}`,
        },
      },
    },
    MuiTooltip: {
      defaultProps: {
        arrow: true,
      },
    },
  },
});

export default theme;
