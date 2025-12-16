import {
  Drawer,
  Toolbar,
  Divider,
  Typography,
  IconButton,
  Box,
  useTheme,
  useMediaQuery,
  TextField,
  InputAdornment,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import SearchIcon from '@mui/icons-material/Search';
import { APP_NAME } from '../../utils/constants';
import { menuCategories } from '../../config/menuConfig';
import CategoryMenu from '../navigation/CategoryMenu';
import { useState, useMemo } from 'react';

const DRAWER_WIDTH = 300;

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrar categorias e itens baseado na busca
  const filteredCategories = useMemo(() => {
    if (!searchTerm.trim()) return menuCategories;

    const lowerSearch = searchTerm.toLowerCase();
    return menuCategories
      .map((category) => {
        const filteredItems = category.items.filter(
          (item) =>
            item.label.toLowerCase().includes(lowerSearch) ||
            category.label.toLowerCase().includes(lowerSearch)
        );
        return filteredItems.length > 0 ? { ...category, items: filteredItems } : null;
      })
      .filter((category): category is typeof menuCategories[0] => category !== null);
  }, [searchTerm]);

  const drawerContent = (
    <>
      <Toolbar
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          minHeight: { xs: 56, sm: 64 },
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
          {APP_NAME}
        </Typography>
        {isMobile && (
          <IconButton onClick={onClose} sx={{ color: 'inherit' }}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Toolbar>
      <Divider />
      <Box sx={{ px: 2, py: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar no menu..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.paper',
            },
          }}
        />
      </Box>
      <Box
        sx={{
          overflowY: 'auto',
          overflowX: 'hidden',
          flex: 1,
          px: 1,
          pb: 2,
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme.palette.divider,
            borderRadius: '4px',
            '&:hover': {
              background: theme.palette.action.hover,
            },
          },
        }}
      >
        {filteredCategories.map((category) => (
          <CategoryMenu
            key={category.id}
            category={category}
            onNavigate={isMobile ? onClose : undefined}
          />
        ))}
      </Box>
    </>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        transition: theme.transitions.create('width', {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          borderRight: '1px solid',
          borderColor: 'divider',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
