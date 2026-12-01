import { createTheme } from '@mui/material/styles';

const theme = createTheme(
  {
    colorSchemes: {
      light: true,
      dark: true,
    },

    cssVariables: {
      colorSchemeSelector: 'class',
    },

    typography: {
      fontFamily: 'Roboto, sans-serif',
    },
  },
  {
    // components theme overide
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color 250ms ease, color 250ms ease',
          },

          '*, *::before, *::after': {
            transition:
              'background-color 250ms ease, color 250ms ease, border-color 250ms ease',
          },

          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              transitionDuration: '0ms !important',
            },
          },
        },
      },
    },
  },
);

export default theme;
