import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { router } from './routes';
import { SnackbarProvider } from './components/common/SnackbarProvider';
import './index.css';
import { useEffect, useMemo, useState } from 'react';
import type { PaletteMode } from '@mui/material/styles';
import { createAppTheme } from './theme/theme';
import { useSettingsStore } from './store/settingsStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppProviders() {
  const themeMode = useSettingsStore((s) => s.themeMode);
  const [systemMode, setSystemMode] = useState<PaletteMode>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    if (!window.matchMedia) return;

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemMode(mql.matches ? 'dark' : 'light');

    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const resolvedMode: PaletteMode = themeMode === 'system' ? systemMode : themeMode;
  const theme = useMemo(() => createAppTheme(resolvedMode), [resolvedMode]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <RouterProvider router={router} />
        </SnackbarProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>
);
