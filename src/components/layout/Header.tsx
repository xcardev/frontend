import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Breadcrumbs,
  Link,
  Box,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import { useAuthStore } from '../../store/authStore';
import { findMenuItemByPath, findCategoryByPath } from '../../config/menuConfig';

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setAnchorEl(null);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Gerar breadcrumbs baseado na rota usando menuConfig
  const generateBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: Array<{ label: string; path: string }> = [];

    // Encontrar item atual
    const currentItem = findMenuItemByPath(location.pathname);
    const currentCategory = findCategoryByPath(location.pathname);

    if (currentItem && currentCategory) {
      // Não mostrar breadcrumbs extras no Dashboard
      if (currentItem.path === '/dashboard') {
        return breadcrumbs;
      }

      // Adicionar categoria se não for Dashboard ou Comunicação
      if (currentItem.path !== '/dashboard' && currentItem.path !== '/comunicacao') {
        breadcrumbs.push({ label: currentCategory.label, path: currentCategory.items[0]?.path || '#' });
      }
      // Adicionar item atual
      breadcrumbs.push({ label: currentItem.label, path: currentItem.path });
    } else {
      // Fallback: usar path segments
      pathSegments.forEach((_, index) => {
        const path = '/' + pathSegments.slice(0, index + 1).join('/');
        const item = findMenuItemByPath(path);
        if (item) {
          if (item.path === '/dashboard') return;
          breadcrumbs.push({ label: item.label, path: item.path });
        }
      });
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <AppBar 
      position="sticky" 
      elevation={1} 
      sx={{ 
        bgcolor: 'background.paper', 
        color: 'text.primary',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ px: { xs: 2, sm: 3 }, minHeight: { xs: 56, sm: 64 } }}>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          onClick={onMenuClick}
          sx={{ mr: 2, display: { md: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Breadcrumbs 
          aria-label="breadcrumb" 
          sx={{ flexGrow: 1 }}
          separator={<Typography color="text.secondary">/</Typography>}
        >
          <Link
            component="button"
            variant="body2"
            onClick={() => navigate('/dashboard')}
            sx={{ 
              textDecoration: 'none', 
              cursor: 'pointer',
              color: 'primary.main',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Dashboard
          </Link>
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return isLast ? (
              <Typography key={crumb.path} color="text.primary" variant="body2" fontWeight={500}>
                {crumb.label}
              </Typography>
            ) : (
              <Link
                key={crumb.path}
                component="button"
                variant="body2"
                onClick={() => navigate(crumb.path)}
                sx={{ 
                  textDecoration: 'none', 
                  cursor: 'pointer',
                  color: 'text.secondary',
                  '&:hover': { 
                    textDecoration: 'underline',
                    color: 'primary.main',
                  },
                }}
              >
                {crumb.label}
              </Link>
            );
          })}
        </Breadcrumbs>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
          {!isMobile && (
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              {user?.nome || user?.email}
            </Typography>
          )}
          <IconButton
            onClick={handleMenuOpen}
            size="small"
            sx={{ 
              p: 0.5,
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
              {(user?.nome || user?.email || 'U').charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            PaperProps={{
              sx: {
                mt: 1.5,
                minWidth: 200,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {user?.nome || 'Usuário'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={() => { handleMenuClose(); navigate('/perfil'); }}>
              <PersonIcon sx={{ mr: 1.5, fontSize: 20 }} />
              Perfil
            </MenuItem>
            <MenuItem onClick={() => { handleMenuClose(); navigate('/configuracoes'); }}>
              <SettingsIcon sx={{ mr: 1.5, fontSize: 20 }} />
              Configurações
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1.5, fontSize: 20 }} />
              Sair
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
