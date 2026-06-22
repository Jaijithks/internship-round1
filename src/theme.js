import { createTheme } from '@mui/material/styles';

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: '#0066ff', // Vibrant blue similar to TaskPlanet
        light: '#4d94ff',
        dark: '#0047b3',
        contrastText: '#ffffff',
      },
      secondary: {
        main: '#ff9900', // Gold/orange badge colors
        light: '#ffb84d',
        dark: '#cc7a00',
        contrastText: '#ffffff',
      },
      background: {
        default: mode === 'light' ? '#f4f6f8' : '#0a192f',
        paper: mode === 'light' ? '#ffffff' : '#172a45',
      },
      text: {
        primary: mode === 'light' ? '#2c3e50' : '#f8f9fa',
        secondary: mode === 'light' ? '#606f7b' : '#a8b2d1',
      },
    },
    typography: {
      fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: {
        fontWeight: 700,
        letterSpacing: '-0.5px',
      },
      h6: {
        fontWeight: 600,
        letterSpacing: '-0.3px',
      },
      body1: {
        fontSize: '0.95rem',
        lineHeight: 1.5,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 24, // Rounded buttons like TaskPlanet
            padding: '8px 20px',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0px 4px 12px rgba(0, 102, 255, 0.2)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: mode === 'light' 
              ? '0px 4px 20px rgba(0, 0, 0, 0.05)' 
              : '0px 4px 20px rgba(0, 0, 0, 0.3)',
            border: mode === 'light' ? '1px solid #e9ecef' : '1px solid #233554',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            fontWeight: 500,
          },
        },
      },
    },
  });
