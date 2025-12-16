import { Box, Card, CardContent, Divider, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import AppLayout from '../../components/layout/AppLayout';
import { useSettingsStore, type ThemeMode } from '../../store/settingsStore';

export default function SettingsPage() {
  const themeMode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);

  return (
    <AppLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          Configurações
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Preferências da interface
        </Typography>
      </Box>

      <Stack spacing={3}>
        <Card variant="outlined">
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Aparência
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Tema
            </Typography>
            <ToggleButtonGroup
              exclusive
              value={themeMode}
              onChange={(_e, value: ThemeMode | null) => value && setThemeMode(value)}
              size="small"
            >
              <ToggleButton value="system">Sistema</ToggleButton>
              <ToggleButton value="light">Claro</ToggleButton>
              <ToggleButton value="dark">Escuro</ToggleButton>
            </ToggleButtonGroup>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Ambiente
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary">
              API: {import.meta.env.VITE_API_URL || 'http://localhost:8080'}
            </Typography>
          </CardContent>
        </Card>
      </Stack>
    </AppLayout>
  );
}

