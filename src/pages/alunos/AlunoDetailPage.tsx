import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Typography,
  Paper,
  CircularProgress,
  Chip,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AppLayout from '../../components/layout/AppLayout';
import { alunosApi } from '../../api/endpoints/alunos';
import { formatPhone, formatDate, formatCPF } from '../../utils/formatters';

export default function AlunoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: aluno, isLoading } = useQuery({
    queryKey: ['aluno', id],
    queryFn: () => alunosApi.buscarPorId(id!),
  });

  if (isLoading) {
    return (
      <AppLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      </AppLayout>
    );
  }

  if (!aluno) {
    return (
      <AppLayout>
        <Typography>Aluno não encontrado</Typography>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/alunos')}
        >
          Voltar
        </Button>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => navigate(`/alunos/${id}/editar`)}
        >
          Editar
        </Button>
      </Box>

      <Typography variant="h4" gutterBottom>
        {aluno.nome}
      </Typography>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary">
              Status
            </Typography>
            <Chip
              label={aluno.status}
              color={aluno.status === 'ATIVO' ? 'success' : 'default'}
              sx={{ mt: 1 }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary">
              CPF
            </Typography>
            <Typography>{aluno.cpf ? formatCPF(aluno.cpf) : '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary">
              Data de Nascimento
            </Typography>
            <Typography>
              {aluno.dataNascimento ? formatDate(aluno.dataNascimento) : '-'}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary">
              Telefone
            </Typography>
            <Typography>{aluno.telefone ? formatPhone(aluno.telefone) : '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary">
              Email
            </Typography>
            <Typography>{aluno.email || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="textSecondary">
              Data de Criação
            </Typography>
            <Typography>{formatDate(aluno.dataCriacao)}</Typography>
          </Grid>
          {aluno.endereco && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">
                Endereço
              </Typography>
              <Typography>{aluno.endereco}</Typography>
            </Grid>
          )}
          {aluno.historicoEscolar && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">
                Histórico Escolar
              </Typography>
              <Typography>{aluno.historicoEscolar}</Typography>
            </Grid>
          )}
          {aluno.historicoGraduacao && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">
                Histórico de Graduação
              </Typography>
              <Typography>{aluno.historicoGraduacao}</Typography>
            </Grid>
          )}
          {aluno.lesoes && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">
                Lesões
              </Typography>
              <Typography>{aluno.lesoes}</Typography>
            </Grid>
          )}
          {aluno.anotacoesInternas && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary">
                Anotações Internas
              </Typography>
              <Typography>{aluno.anotacoesInternas}</Typography>
            </Grid>
          )}
        </Grid>
      </Paper>
    </AppLayout>
  );
}
