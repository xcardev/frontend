import { ListItem, ListItemButton, ListItemIcon, ListItemText, Badge } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import type { MenuItem as MenuItemType } from '../../config/menuConfig';

interface MenuItemProps {
  item: MenuItemType;
  onNavigate?: () => void;
}

export default function MenuItem({ item, onNavigate }: MenuItemProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isSelected =
    item.path === '/dashboard' || item.path === '/comunicacao'
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);

  const handleClick = () => {
    navigate(item.path);
    if (onNavigate) onNavigate();
  };

  return (
    <ListItem disablePadding sx={{ mb: 0.5 }}>
      <ListItemButton
        selected={isSelected}
        onClick={handleClick}
        sx={{
          borderRadius: 2,
          py: 1.5,
          px: 2,
          '&.Mui-selected': {
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            '&:hover': {
              bgcolor: 'primary.dark',
            },
            '& .MuiListItemIcon-root': {
              color: 'primary.contrastText',
            },
          },
          '&:hover': {
            bgcolor: 'action.hover',
          },
        }}
      >
        <ListItemIcon
          sx={{
            color: isSelected ? 'primary.contrastText' : 'inherit',
            minWidth: 40,
          }}
        >
          {item.badge ? (
            <Badge badgeContent={item.badge} color="error">
              {item.icon}
            </Badge>
          ) : (
            item.icon
          )}
        </ListItemIcon>
        <ListItemText
          primary={item.label}
          primaryTypographyProps={{
            fontWeight: isSelected ? 600 : 400,
            fontSize: '0.95rem',
          }}
        />
      </ListItemButton>
    </ListItem>
  );
}

