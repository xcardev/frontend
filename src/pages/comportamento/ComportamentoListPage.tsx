import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Rating,
  TextField,
  MenuItem,
  TablePagination,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AppLayout from '../../components/layout/AppLayout';
import { comportamentoApi } from '../../api/endpoints/comportamento';
import { alunosApi } from '../../api/endpoints/alunos';
import { modalidadesApi } from '../../api/endpoints/modalidades';
import { formatDate } from '../../utils/formatters';
import { MESES } from '../../utils/constants';
import { useState } from 'react';

export default function ComportamentoListPage() {
  const navigate = useNavigate();
  const [alunoId, setAlunoId] = useState<string>('');
  const [modalidadeId, setModalidadeId] = useState<string>('');
  const [mes, setMes] = useState<string>('');
  const [ano, setAno] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [showAll, setShowAll] = useState(false);

  const { data: alunos } = useQuery({
    queryKey: ['alunos'],
    queryFn: () => alunosApi.listar('ATIVO'),
  });

  const { data: avaliacoesData, isLoading } = useQuery({
    queryKey: ['comportamento', alunoId, modalidadeId, mes, ano, page, rowsPerPage, showAll],
    queryFn: () => {
      if (showAll) {
        return comportamentoApi.listarPaginated({
          alunoId: alunoId || undefined,
          modalidadeId: modalidadeId || undefined,
          mes: mes ? parseInt(mes, 10) : undefined,
          ano: ano ? parseInt(ano, 10) : undefined,
          page,
          size: rowsPerPage,
          paginated: true,
        });
      } else if (alunoId) {
        return comportamentoApi.listarPaginated({
          alunoId,
          page,
          size: rowsPerPage,
          paginated: true,
        });
      }
      return Promise.resolve({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 20, first: true, last: true });
    },
    enabled: showAll || !!alunoId,
  });

  const { data: avaliacoesLegacy } = useQuery({
    queryKey: ['comportamento-legacy', alunoId],
    queryFn: () => comportamentoApi.buscarHistorico(alunoId),
    enabled: !!alunoId && !showAll,
  });

  const { data: modalidades } = useQuery({
    queryKey: ['modalidades'],
    queryFn: () => modalidadesApi.listar(),
  });

  const getAlunoNome = (id: string) => {
    return alunos?.find((a) => a.id === id)?.nome || '-';
  };

  const getModalidadeNome = (id: string) => {
    return modalidades?.find((m) => m.id === id)?.nome || '-';
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const avaliacoes = showAll ? (avaliacoesData?.content || []) : (avaliacoesLegacy || []);
  const totalElements = avaliacoesData?.totalElements || avaliacoes.length;

  return (
    <AppLayout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Avaliações Comportamentais</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/comportamento/novo')}
        >
          Nova Avaliação
        </Button>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          <TextField
            select
            label="Aluno"
            value={alunoId}
            onChange={(e) => {
              setAlunoId(e.target.value);
              setPage(0);
            }}
            sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 200 } }}
            size="small"
          >
            <MenuItem value="">Todos os alunos</MenuItem>
            {alunos?.map((aluno) => (
              <MenuItem key={aluno.id} value={aluno.id}>
                {aluno.nome}
              </MenuItem>
            ))}
          </TextField>
          {showAll && (
            <>
              <TextField
                select
                label="Modalidade"
                value={modalidadeId}
                onChange={(e) => {
                  setModalidadeId(e.target.value);
                  setPage(0);
                }}
                sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 200 } }}
                size="small"
              >
                <MenuItem value="">Todas</MenuItem>
                {modalidades?.map((modalidade) => (
                  <MenuItem key={modalidade.id} value={modalidade.id}>
                    {modalidade.nome}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Mês"
                value={mes}
                onChange={(e) => {
                  setMes(e.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: { xs: '100%', sm: 120 } }}
                size="small"
              >
                <MenuItem value="">Todos</MenuItem>
                {MESES.map((nomeMes, index) => (
                  <MenuItem key={index + 1} value={String(index + 1)}>
                    {nomeMes}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Ano"
                type="number"
                value={ano}
                onChange={(e) => {
                  setAno(e.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: { xs: '100%', sm: 100 } }}
                size="small"
                inputProps={{ min: 2020, max: 2030 }}
              />
            </>
          )}
        </Box>
        <Button
          variant="outlined"
          size="small"
          onClick={() => {
            setShowAll(!showAll);
            setPage(0);
          }}
        >
          {showAll ? 'Mostrar apenas por aluno' : 'Mostrar todas as avaliações'}
        </Button>
      </Paper>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (alunoId || showAll) && avaliacoes ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Aluno</TableCell>
                <TableCell>Modalidade</TableCell>
                <TableCell>Período</TableCell>
                <TableCell>Nota</TableCell>
                <TableCell>Observações</TableCell>
                <TableCell>Data</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {avaliacoes.map((avaliacao) => (
                <TableRow key={avaliacao.id}>
                  <TableCell>{getAlunoNome(avaliacao.alunoId)}</TableCell>
                  <TableCell>{getModalidadeNome(avaliacao.modalidadeId)}</TableCell>
                  <TableCell>
                    {MESES[avaliacao.mes - 1]} / {avaliacao.ano}
                  </TableCell>
                  <TableCell>
                    <Rating 
                      value={avaliacao.nota || ((avaliacao.desempenho + avaliacao.disciplina + avaliacao.participacao + avaliacao.tecnica) / 4)} 
                      readOnly 
                      size="small" 
                    />
                  </TableCell>
                  <TableCell>{avaliacao.observacoes || '-'}</TableCell>
                  <TableCell>{formatDate(avaliacao.dataCriacao)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {showAll && avaliacoesData && (
            <TablePagination
              component="div"
              count={totalElements}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50, 100]}
              labelRowsPerPage="Linhas por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`
              }
            />
          )}
        </TableContainer>
      ) : (
        <Paper sx={{ p: 3 }}>
          <Typography variant="body1" color="text.secondary" align="center">
            Selecione um aluno para visualizar as avaliações
          </Typography>
        </Paper>
      )}
    </AppLayout>
  );
}
