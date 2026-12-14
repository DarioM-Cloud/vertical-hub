'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useAuth } from '@/hooks/useAuth';
import { setUserRole } from '@/lib/actions/roles';
import AdminRolesTemplate from '@/components/templates/roles/adminRoles';
import Loader from '@/components/_base/ui/loader';

export default function AdminRolesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [usuarios, setUsuarios] = useState([]);
  const [rocodromos, setRocodromos] = useState([]);
  const [isFetching, setIsFetching] = useState(true);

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
        const [usersSnap, rocoSnap] = await Promise.all([
          getDocs(collection(db, 'usuarios')),
          getDocs(collection(db, 'rocodromos')),
        ]);
        if (cancelled) return;
        setUsuarios(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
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
      if (!result.ok) throw new Error(result.error);
      setUsuarios(prev => prev.map(u => u.id === userId ? { ...u, rol: nuevoRol, adminRocoId: nuevoRol === 'rocoadmin' ? adminRocoId : null } : u));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading || isFetching) return <Loader />;

  return (
    <AdminRolesTemplate
      usuarios={usuarios}
      rocodromos={rocodromos}
      onUpdateUserRole={handleUpdateUserRole}
    />
  );
}