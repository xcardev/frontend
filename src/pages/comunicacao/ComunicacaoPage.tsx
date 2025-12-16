import { useNavigate } from 'react-router-dom';
import { Typography, Button, Box, Paper, TextField, MenuItem } from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AddIcon from '@mui/icons-material/Add';
import AppLayout from '../../components/layout/AppLayout';
import { useQuery } from '@tanstack/react-query';
import { comunicacaoApi } from '../../api/endpoints/comunicacao';
import { useState } from 'react';
import { formatPhone } from '../../utils/formatters';

export default function ComunicacaoPage() {
  const navigate = useNavigate();
  const [filtro, setFiltro] = useState<string>('inadimplentes');

  const { data: telefones, isLoading } = useQuery({
    queryKey: [`telefones-${filtro}`],
    queryFn: () => {
      switch (filtro) {
        case 'inadimplentes':
          return comunicacaoApi.filtrarInadimplentes();
        case 'avaliacoes':
          return comunicacaoApi.filtrarAvaliacoesPendentes();
        case 'faltas':
          return comunicacaoApi.filtrarFaltasExcessivas();
        default:
          return Promise.resolve([]);
      }
    },
  });

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Comunicação WhatsApp</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/comunicacao/enviar')}
          disabled={!telefones || telefones.length === 0}
        >
          Enviar Mensagem
        </Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Filtrar Alunos
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              select
              label="Filtro"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              fullWidth
            >
              <MenuItem value="inadimplentes">Inadimplentes</MenuItem>
              <MenuItem value="avaliacoes">Avaliações Pendentes</MenuItem>
              <MenuItem value="faltas">Faltas Excessivas</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body1" sx={{ mb: 2 }}>
              Total de telefones encontrados: <strong>{telefones?.length || 0}</strong>
            </Typography>
            {isLoading ? (
              <Typography variant="body2" color="text.secondary">
                Carregando...
              </Typography>
            ) : telefones && telefones.length > 0 ? (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Telefones:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {telefones.slice(0, 20).map((telefone, index) => (
                    <Typography key={index} variant="body2" sx={{ fontFamily: 'monospace' }}>
                      {formatPhone(telefone)}
                    </Typography>
                  ))}
                  {telefones.length > 20 && (
                    <Typography variant="body2" color="text.secondary">
                      ... e mais {telefones.length - 20}
                    </Typography>
                  )}
                </Box>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Nenhum telefone encontrado para este filtro.
              </Typography>
            )}
          </Grid>
        </Grid>
      </Paper>
    </AppLayout>
  );
}
