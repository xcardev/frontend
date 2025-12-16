import { useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import type { MenuCategory } from '../../config/menuConfig';
import MenuItem from './MenuItem';
import { useLocation } from 'react-router-dom';

interface CategoryMenuProps {
  category: MenuCategory;
  onNavigate?: () => void;
}

export default function CategoryMenu({ category, onNavigate }: CategoryMenuProps) {
  const location = useLocation();
  
  // Verificar se algum item da categoria está ativo
  const hasActiveItem = category.items.some((item) => {
    if (item.path === '/dashboard' || item.path === '/comunicacao') {
      return location.pathname === item.path;
    }
    return location.pathname.startsWith(item.path);
  });

  // Expandir categoria se tiver item ativo
  const [expanded, setExpanded] = useState(hasActiveItem);

  return (
    <Accordion
      expanded={expanded}
      onChange={(_, isExpanded) => setExpanded(isExpanded)}
      disableGutters
      sx={{
        boxShadow: 'none',
        '&:before': { display: 'none' },
        '&.Mui-expanded': {
          margin: 0,
        },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          px: 2,
          py: 1,
          minHeight: 48,
          '&.Mui-expanded': {
            minHeight: 48,
          },
          '& .MuiAccordionSummary-content': {
            margin: '12px 0',
            '&.Mui-expanded': {
              margin: '12px 0',
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
          <Box
            sx={{
              color: hasActiveItem ? 'primary.main' : 'text.secondary',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {category.icon}
          </Box>
          <Typography
            variant="body2"
            sx={{
              fontWeight: hasActiveItem ? 600 : 500,
              color: hasActiveItem ? 'primary.main' : 'text.primary',
            }}
          >
            {category.label}
          </Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: 1, py: 0.5, pt: 0 }}>
        {category.items.map((item) => (
          <MenuItem key={item.id} item={item} onNavigate={onNavigate} />
        ))}
      </AccordionDetails>
    </Accordion>
  );
}

