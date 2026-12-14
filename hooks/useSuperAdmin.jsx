'use client';

import { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { setUserBlocked, setUserRole } from '@/lib/actions/roles';
import { collection, onSnapshot } from 'firebase/firestore';

// Read side of the superadmin panel. Gyms and their photos are written only by the server and
// the scripts (firestore.rules), so nothing here writes to them.
export function useSuperAdmin() {
  const [rocodromos, setRocodromos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  // Loading ends when gyms and users have answered once, even with no documents or an error.
  const [ready, setReady] = useState({ rocodromos: false, usuarios: false });

  useEffect(() => {
    const markReady = (key) => setReady(prev => (prev[key] ? prev : { ...prev, [key]: true }));
    const onError = (key) => (error) => {
      console.error(error);
      markReady(key);
    };

    const unsubRocos = onSnapshot(collection(db, 'rocodromos'), (snap) => {
      setRocodromos(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markReady('rocodromos');
    }, onError('rocodromos'));

    const unsubUsers = onSnapshot(collection(db, 'usuarios'), (snap) => {
      setUsuarios(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markReady('usuarios');
    }, onError('usuarios'));

    return () => {
      unsubRocos();
      unsubUsers();
    };
  }, []);

  const loading = !(ready.rocodromos && ready.usuarios);

  // One entry per gym with a photo (field `foto`, lib/schemas/index.js), derived on render.
  const fotos = useMemo(() => rocodromos
    .filter(r => r.foto?.url)
    .map(r => ({
      rocodromoId: r.id,
      rocodromo: r.nombre,
      url: r.foto.urlPequena || r.foto.url,
      autor: r.foto.autor,
      licencia: r.foto.licencia,
      licenciaUrl: r.foto.licenciaUrl,
      fuenteUrl: r.foto.fuenteUrl,
      ilustrativa: r.foto.ilustrativa,
    })), [rocodromos]);

  const updateUserRole = async (id, newRole, adminRocoId = null) => {
    try {
      // Roles are custom claims, set only on the server (docs/design.md §5.2).
      const result = await setUserRole(id, newRole, newRole === 'rocoadmin' ? adminRocoId : null);
      if (!result.ok) throw new Error(result.error);
    } catch (error) {}
  };

  const toggleBlockUser = async (id, currentStatus) => {
    try {
      // Blocking disables the account on the server (docs/design.md §5.1).
      const result = await setUserBlocked(id, !currentStatus);
      if (!result.ok) throw new Error(result.error);
    } catch (error) {}
  };

  return {
    rocodromos,
    usuarios,
    fotos,
    loading,
    updateUserRole,
    toggleBlockUser,
  };
}
