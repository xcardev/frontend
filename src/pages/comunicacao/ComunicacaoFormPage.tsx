import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  MenuItem,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  FormLabel,
  Alert,
  Divider,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import AppLayout from '../../components/layout/AppLayout';
import { comunicacaoApi } from '../../api/endpoints/comunicacao';
import { alunosApi } from '../../api/endpoints/alunos';
import { formatPhone } from '../../utils/formatters';

type TipoMensagem = 'resposta' | 'template';

export default function ComunicacaoFormPage() {
  const navigate = useNavigate();
  const [tipoMensagem, setTipoMensagem] = useState<TipoMensagem>('resposta');
  const [filtroTelefones, setFiltroTelefones] = useState<'inadimplentes' | 'avaliacoes' | 'faltas' | 'todos'>('todos');
  const [telefonesSelecionados, setTelefonesSelecionados] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [parametros, setParametros] = useState<Record<string, string>>({});

  const { data: alunos, isLoading: loadingAlunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar('ATIVO'),
  });

  const { data: telefonesInadimplentes, isLoading: loadingInadimplentes } = useQuery({
    queryKey: ['telefones-inadimplentes'],
    queryFn: () => comunicacaoApi.filtrarInadimplentes(),
  });

  const { data: telefonesAvaliacoes, isLoading: loadingAvaliacoes } = useQuery({
    queryKey: ['telefones-avaliacoes'],
    queryFn: () => comunicacaoApi.filtrarAvaliacoesPendentes(),
  });

  const { data: telefonesFaltas, isLoading: loadingFaltas } = useQuery({
    queryKey: ['telefones-faltas'],
    queryFn: () => comunicacaoApi.filtrarFaltasExcessivas(),
  });

  const telefonesFiltrados = useMemo(() => {
    switch (filtroTelefones) {
      case 'inadimplentes':
        return telefonesInadimplentes || [];
      case 'avaliacoes':
        return telefonesAvaliacoes || [];
      case 'faltas':
        return telefonesFaltas || [];
      default:
        return alunos?.map((a) => a.telefone).filter(Boolean) || [];
    }
  }, [filtroTelefones, telefonesInadimplentes, telefonesAvaliacoes, telefonesFaltas, alunos]);

  const alunosFiltrados = useMemo(() => {
    if (!alunos) return [];
    return alunos.filter((a) => a.telefone && telefonesFiltrados.includes(a.telefone));
  }, [alunos, telefonesFiltrados]);

  const previewMensagem = useMemo(() => {
    if (tipoMensagem === 'resposta') {
      return mensagem;
    } else {
      let preview = `Template: ${templateName}\n`;
      if (Object.keys(parametros).length > 0) {
        preview += '\nParâmetros:\n';
        Object.entries(parametros).forEach(([key, value]) => {
          preview += `- ${key}: ${value}\n`;
        });
      }
      return preview;
    }
  }, [tipoMensagem, mensagem, templateName, parametros]);

  const mutation = useMutation({
    mutationFn: async (data: { telefone: string; tipo: TipoMensagem; mensagem?: string; templateName?: string; parametros?: Record<string, string> }) => {
      if (data.tipo === 'resposta') {
        await comunicacaoApi.enviarResposta(data.telefone, data.mensagem!);
      } else {
        await comunicacaoApi.enviarTemplate(data.telefone, data.templateName!, data.parametros);
      }
    },
    onSuccess: () => {
      navigate('/comunicacao');
    },
  });

  const handleToggleTelefone = (telefone: string) => {
    setTelefonesSelecionados((prev) =>
      prev.includes(telefone)
        ? prev.filter((t) => t !== telefone)
        : [...prev, telefone]
    );
  };

  const handleSelecionarTodos = () => {
    if (telefonesSelecionados.length === alunosFiltrados.length) {
      setTelefonesSelecionados([]);
    } else {
      setTelefonesSelecionados(alunosFiltrados.map((a) => a.telefone!).filter(Boolean));
    }
  };

  const handleEnviar = async () => {
    try {
      for (const telefone of telefonesSelecionados) {
        await mutation.mutateAsync({
          telefone,
          tipo: tipoMensagem,
          mensagem: tipoMensagem === 'resposta' ? mensagem : undefined,
          templateName: tipoMensagem === 'template' ? templateName : undefined,
          parametros: tipoMensagem === 'template' ? parametros : undefined,
        });
      }
    } catch (error) {
      console.error('Erro ao enviar mensagens:', error);
    }
  };

  const isLoading = loadingAlunos || loadingInadimplentes || loadingAvaliacoes || loadingFaltas;

  return (
    <AppLayout>
      <Typography variant="h4" gutterBottom>
        Enviar Mensagem WhatsApp
      </Typography>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormControl component="fieldset">
              <FormLabel component="legend">Tipo de Mensagem</FormLabel>
              <RadioGroup
                row
                value={tipoMensagem}
                onChange={(e) => {
                  setTipoMensagem(e.target.value as TipoMensagem);
                  setTelefonesSelecionados([]);
                }}
              >
                <FormControlLabel value="resposta" control={<Radio />} label="Mensagem de Resposta (24h)" />
                <FormControlLabel value="template" control={<Radio />} label="Template Marketing" />
              </RadioGroup>
            </FormControl>
          </Grid>

          {tipoMensagem === 'resposta' ? (
            <Grid item xs={12}>
              <TextField
                label="Mensagem *"
                fullWidth
                multiline
                rows={4}
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Digite sua mensagem aqui..."
                helperText={`${mensagem.length} caracteres`}
              />
            </Grid>
          ) : (
            <>
              <Grid item xs={12}>
                <Alert severity="info">
                  Templates devem ser aprovados pela Meta antes do uso. Use apenas templates aprovados.
                </Alert>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Nome do Template *"
                  fullWidth
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="ex: mensalidade_pendente"
                  helperText="Nome exato do template aprovado"
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Parâmetros do template (JSON)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={JSON.stringify(parametros, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      if (typeof parsed === 'object' && parsed !== null) {
                        setParametros(parsed);
                      }
                    } catch {
                      // Ignore invalid JSON
                    }
                  }}
                  placeholder='{"nome": "João", "valor": "R$ 100,00"}'
                />
              </Grid>
            </>
          )}

          <Grid item xs={12}>
            <Divider />
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Selecionar Destinatários
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  select
                  label="Filtrar por"
                  value={filtroTelefones}
                  onChange={(e) => {
                    setFiltroTelefones(e.target.value as any);
                    setTelefonesSelecionados([]);
                  }}
                  sx={{ minWidth: 200 }}
                >
                  <MenuItem value="todos">Todos os alunos</MenuItem>
                  <MenuItem value="inadimplentes">Inadimplentes</MenuItem>
                  <MenuItem value="avaliacoes">Avaliações pendentes</MenuItem>
                  <MenuItem value="faltas">Faltas excessivas</MenuItem>
                </TextField>
                <Button variant="outlined" onClick={handleSelecionarTodos}>
                  {telefonesSelecionados.length === alunosFiltrados.length ? 'Desselecionar Todos' : 'Selecionar Todos'}
                </Button>
              </Box>
            </Box>
            <Chip
              label={`${telefonesSelecionados.length} selecionado(s)`}
              color="primary"
              sx={{ mb: 2 }}
            />
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : alunosFiltrados.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Aluno</TableCell>
                      <TableCell>Telefone</TableCell>
                      <TableCell align="center">Selecionar</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {alunosFiltrados.map((aluno) => (
                      <TableRow key={aluno.id}>
                        <TableCell>{aluno.nome}</TableCell>
                        <TableCell>{aluno.telefone ? formatPhone(aluno.telefone) : '-'}</TableCell>
                        <TableCell align="center">
                          <Checkbox
                            checked={telefonesSelecionados.includes(aluno.telefone!)}
                            onChange={() => handleToggleTelefone(aluno.telefone!)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info">Nenhum aluno encontrado com este filtro.</Alert>
            )}
          </Grid>

          {previewMensagem && (
            <Grid item xs={12}>
              <Divider />
              <Box sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Preview da Mensagem
                </Typography>
                <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {previewMensagem}
                  </Typography>
                </Paper>
              </Box>
            </Grid>
          )}

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={() => navigate('/comunicacao')}>
                Cancelar
              </Button>
              <Button
                variant="contained"
                onClick={handleEnviar}
                disabled={
                  mutation.isPending ||
                  telefonesSelecionados.length === 0 ||
                  (tipoMensagem === 'resposta' && !mensagem.trim()) ||
                  (tipoMensagem === 'template' && !templateName.trim())
                }
              >
                {mutation.isPending ? 'Enviando...' : `Enviar para ${telefonesSelecionados.length} destinatário(s)`}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </AppLayout>
  );
}
