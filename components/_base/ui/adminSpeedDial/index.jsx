'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import { ShieldAlert, Settings, X, Building } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

// Only inside the admin panels; on public pages staff reach them from the "Panel" link in the navbar.
const RUTA_ADMIN = /^\/admin(-roco|-roles)?(\/|$)/;

export default function AdminSpeedDial() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  if (!RUTA_ADMIN.test(pathname ?? '') || !user || (!user.isSuperAdmin && !user.isRocoAdmin)) {
    return null;
  }

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const actions = [];

  if (user.isSuperAdmin) {
    actions.push({
      icon: <ShieldAlert size={20} color="#0f172a" aria-hidden="true" />, 
      name: 'Panel global (SuperAdmin)',
      onClick: () => {
        handleClose();
        router.push('/admin');
      }
    });
  }

  if (user.isRocoAdmin) {
    actions.push({
      icon: <Building size={20} color="#0f172a" aria-hidden="true" />, 
      name: 'Gestionar mi rocódromo',
      onClick: () => {
        handleClose();
        router.push('/admin-roco');
      }
    });
  }

  return (
    <SpeedDial
      ariaLabel="Menú de administración"
      sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 9999 }}
      icon={<SpeedDialIcon icon={<Settings size={24} />} openIcon={<X size={24} />} />}
      onClose={handleClose}
      onOpen={handleOpen}
      open={open}
      FabProps={{
        sx: {
          backgroundColor: '#3b82f6',
          width: '60px',
          height: '60px',
          '&:hover': {
            backgroundColor: '#2563eb',
          }
        }
      }}
    >
      {actions.map((action) => (
        <SpeedDialAction
          key={action.name}
          icon={action.icon}
          // MUI 9 dropped tooltipTitle: the title now goes through the tooltip slot, which also
          // names the button for screen readers.
          slotProps={{ tooltip: { title: action.name } }}
          onClick={action.onClick}
          sx={{
            width: '48px',
            height: '48px'
          }}
        />
      ))}
    </SpeedDial>
  );
}