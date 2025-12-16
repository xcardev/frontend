import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Typography,
  Box,
  Paper,
  Button,
  TextField,
  CircularProgress,
  Card,
  CardContent,
  IconButton,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import AppLayout from '../../components/layout/AppLayout';
import { agendaApi } from '../../api/endpoints/agenda';
import { startOfWeek, endOfWeek, addDays, format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function AgendaCalendarPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<'semana' | 'mes'>('mes');
  const [mesAtual, setMesAtual] = useState<Date>(new Date());

  const inicioMes = startOfMonth(mesAtual);
  const fimMes = endOfMonth(mesAtual);
  const inicioSemana = startOfWeek(inicioMes, { locale: ptBR });
  const fimSemana = endOfWeek(fimMes, { locale: ptBR });

  const { data: eventos, isLoading } = useQuery({
    queryKey: ['agenda', format(inicioSemana, 'yyyy-MM-dd'), format(fimSemana, 'yyyy-MM-dd')],
    queryFn: () => agendaApi.obterEventos(format(inicioSemana, 'yyyy-MM-dd'), format(fimSemana, 'yyyy-MM-dd')),
  });

  const diasMes = eachDayOfInterval({ start: inicioSemana, end: fimSemana });

  const navegarMes = (direcao: 'anterior' | 'proximo') => {
    setMesAtual(direcao === 'proximo' ? addMonths(mesAtual, 1) : subMonths(mesAtual, 1));
  };

  const irParaHoje = () => {
    setMesAtual(new Date());
  };

  const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const formatTimeRange = (dataInicio?: string, dataFim?: string) => {
    const start = dataInicio && dataInicio.includes('T') ? format(new Date(dataInicio), 'HH:mm') : null;
    const end = dataFim && dataFim.includes('T') ? format(new Date(dataFim), 'HH:mm') : null;

    if (start && end) return `${start} - ${end}`;
    if (start) return start;
    return 'Dia todo';
  };

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Agenda</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant={view === 'semana' ? 'contained' : 'outlined'}
            onClick={() => setView('semana')}
          >
            Semana
          </Button>
          <Button
            variant={view === 'mes' ? 'contained' : 'outlined'}
            onClick={() => setView('mes')}
          >
            Mês
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/aulas/novo')}
          >
            Nova Aula
          </Button>
        </Box>
      </Box>

      {view === 'mes' ? (
        <>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <IconButton onClick={() => navegarMes('anterior')}>
                <ArrowBackIosIcon />
              </IconButton>
              <Typography variant="h6">
                {format(mesAtual, 'MMMM yyyy', { locale: ptBR })}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" onClick={irParaHoje}>
                  Hoje
                </Button>
                <IconButton onClick={() => navegarMes('proximo')}>
                  <ArrowForwardIosIcon />
                </IconButton>
              </Box>
            </Box>
          </Paper>

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
	          ) : (
	            <Paper sx={{ p: 2 }}>
	              <Grid container spacing={0.5} columns={7}>
	                {diasSemana.map((dia) => (
	                  <Grid item xs={1} key={dia}>
	                    <Box sx={{ p: 1, textAlign: 'center', fontWeight: 'bold' }}>
	                      {dia}
	                    </Box>
	                  </Grid>
	                ))}
	                {diasMes.map((dia) => {
	                  const eventosDoDia = eventos?.filter((evento) =>
	                    evento.dataInicio ? isSameDay(new Date(evento.dataInicio), dia) : false
	                  );
	                  const isMesAtual = dia.getMonth() === mesAtual.getMonth();
	                  const isHoje = isSameDay(dia, new Date());

	                  return (
	                    <Grid item xs={1} key={dia.toISOString()}>
	                      <Card
	                        sx={{
	                          minHeight: 100,
	                          bgcolor: !isMesAtual ? 'action.disabledBackground' : 'background.paper',
                          border: isHoje ? 2 : 0,
                          borderColor: isHoje ? 'primary.main' : 'transparent',
                        }}
                      >
                        <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: isHoje ? 'bold' : 'normal',
                              color: isMesAtual ? 'text.primary' : 'text.disabled',
                            }}
                          >
                            {format(dia, 'd')}
                          </Typography>
                          <Box sx={{ mt: 0.5 }}>
                            {eventosDoDia && eventosDoDia.length > 0 ? (
	                              eventosDoDia.slice(0, 3).map((evento) => (
	                                <Box
	                                  key={evento.id}
                                  sx={{
                                    p: 0.5,
                                    mb: 0.5,
                                    bgcolor: 'primary.light',
                                    borderRadius: 0.5,
                                    fontSize: '0.7rem',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
	                                  }}
	                                  title={evento.titulo}
	                                >
	                                  {formatTimeRange(evento.dataInicio, evento.dataFim)} • {evento.titulo}
	                                </Box>
	                              ))
	                            ) : null}
                            {eventosDoDia && eventosDoDia.length > 3 && (
                              <Typography variant="caption" color="text.secondary">
                                +{eventosDoDia.length - 3} mais
                              </Typography>
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Paper>
          )}
        </>
      ) : (
        <>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <IconButton onClick={() => navegarMes('anterior')}>
                <ArrowBackIosIcon />
              </IconButton>
              <TextField
                label="Data Início"
                type="date"
                value={format(inicioSemana, 'yyyy-MM-dd')}
                onChange={(e) => setMesAtual(new Date(e.target.value))}
                InputLabelProps={{ shrink: true }}
              />
              <IconButton onClick={() => navegarMes('proximo')}>
                <ArrowForwardIosIcon />
              </IconButton>
              <Button size="small" onClick={irParaHoje}>
                Hoje
              </Button>
            </Box>
          </Paper>

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
	          ) : (
	            <Grid container spacing={2} columns={7}>
	              {Array.from({ length: 7 }, (_, i) => addDays(inicioSemana, i)).map((dia) => {
	                const eventosDoDia = eventos?.filter((evento) =>
	                  evento.dataInicio ? isSameDay(new Date(evento.dataInicio), dia) : false
	                );
	                return (
	                  <Grid item xs={7} md={1} key={dia.toISOString()}>
	                    <Card>
	                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {format(dia, 'dd/MM', { locale: ptBR })}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {format(dia, 'EEEE', { locale: ptBR })}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          {eventosDoDia && eventosDoDia.length > 0 ? (
	                            eventosDoDia.map((evento) => (
	                              <Box
	                                key={evento.id}
                                sx={{
                                  p: 1,
                                  mb: 1,
                                  bgcolor: 'primary.light',
                                  borderRadius: 1,
                                }}
	                              >
	                                <Typography variant="body2" fontWeight="bold">
	                                  {evento.titulo}
	                                </Typography>
	                                <Typography variant="caption">
	                                  {formatTimeRange(evento.dataInicio, evento.dataFim)}
	                                </Typography>
	                              </Box>
	                            ))
	                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Nenhum evento
                            </Typography>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </>
      )}
    </AppLayout>
  );
}
