'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useAuth } from '@/hooks/useAuth';
import { listarUsuarios, setUserRole } from '@/lib/actions/roles';
import { ERROR_GENERICO, textoErrorRol } from '@/lib/mensajesRoles';
import AdminRolesTemplate from '@/components/templates/roles/adminRoles';
import Loader from '@/components/_base/ui/loader';

export default function AdminRolesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [usuarios, setUsuarios] = useState([]);
  const [rocodromos, setRocodromos] = useState([]);
  const [isFetching, setIsFetching] = useState(true);
  // Result of the last role change: { tipo: 'ok' | 'error', texto }.
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (!user.isSuperAdmin) {
      router.push('/');
      return;
    }

    // State is set only after the reads resolve, and never after the page has left.
    let cancelled = false;
    (async () => {
      try {
        // Users through the server: only name, role, gym and status (firestore.rules).
        const [usersResult, rocoSnap] = await Promise.all([
          listarUsuarios(),
          getDocs(collection(db, 'rocodromos')),
        ]);
        if (cancelled) return;
        if (usersResult.ok) setUsuarios(usersResult.usuarios);
        else setAviso({ tipo: 'error', texto: textoErrorRol(usersResult.error) });
        setRocodromos(rocoSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loading, router]);

  const handleUpdateUserRole = async (userId, nuevoRol, adminRocoId = null) => {
    try {
      // Roles are custom claims, set only on the server (docs/design.md §5.2).
      const result = await setUserRole(userId, nuevoRol, nuevoRol === 'rocoadmin' ? adminRocoId : null);
      if (!result.ok) {
        setAviso({ tipo: 'error', texto: textoErrorRol(result.error) });
        return false;
      }
      setUsuarios(prev => prev.map(u => u.id === userId ? { ...u, rol: nuevoRol, adminRocoId: nuevoRol === 'rocoadmin' ? adminRocoId : null } : u));
      setAviso({ tipo: 'ok', texto: 'Rol cambiado. Esa persona tendrá que volver a iniciar sesión.' });
      return true;
    } catch (error) {
      console.error(error);
      setAviso({ tipo: 'error', texto: ERROR_GENERICO });
      return false;
    }
  };

  if (loading || isFetching) return <Loader />;

  return (
    <AdminRolesTemplate
      usuarios={usuarios}
      rocodromos={rocodromos}
      aviso={aviso}
      onCerrarAviso={() => setAviso(null)}
      onUpdateUserRole={handleUpdateUserRole}
    />
  );
}