import { Alert, AlertTitle, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface AlertCardProps {
  severity: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  actionLabel?: string;
  actionPath?: string;
  icon?: ReactNode;
}

export default function AlertCard({
  severity,
  title,
  message,
  actionLabel,
  actionPath,
  icon,
}: AlertCardProps) {
  const navigate = useNavigate();

  return (
    <Alert
      severity={severity}
      icon={icon}
      sx={{
        '& .MuiAlert-message': {
          width: '100%',
        },
      }}
      action={
        actionPath && actionLabel ? (
          <Button
            color="inherit"
            size="small"
            onClick={() => navigate(actionPath)}
            sx={{ mt: 1 }}
          >
            {actionLabel}
          </Button>
        ) : undefined
      }
    >
      <AlertTitle>{title}</AlertTitle>
      <Typography variant="body2">{message}</Typography>
    </Alert>
  );
}

