'use client';

import { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { listarUsuarios, setUserBlocked, setUserRole } from '@/lib/actions/roles';
import { collection, onSnapshot } from 'firebase/firestore';
import { ERROR_GENERICO, textoErrorRol } from '@/lib/mensajesRoles';

// Read side of the superadmin panel. Gyms and their photos are written only by the server and
// the scripts (firestore.rules), so nothing here writes to them.
export function useSuperAdmin() {
  const [rocodromos, setRocodromos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  // Result of the last role or block change: { tipo: 'ok' | 'error', texto }.
  const [aviso, setAviso] = useState(null);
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

    return () => unsubRocos();
  }, []);

  // Users come from a server action with only name, role, gym and status (firestore.rules keeps
  // `usuarios` owner-only). Reloaded after every role or block change.
  const [recarga, setRecarga] = useState(0);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await listarUsuarios();
        if (cancelled) return;
        if (result.ok) setUsuarios(result.usuarios);
        else setAviso({ tipo: 'error', texto: textoErrorRol(result.error) });
      } catch (error) {
        console.error(error);
        if (!cancelled) setAviso({ tipo: 'error', texto: 'No se ha podido cargar la lista de usuarios.' });
      } finally {
        if (!cancelled) setReady(prev => (prev.usuarios ? prev : { ...prev, usuarios: true }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [recarga]);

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

  // Runs a server action and turns its result into a visible message. The list is reloaded only
  // after a change succeeds, so a refused change simply keeps showing the old value.
  const ejecutar = async (accion, textoOk) => {
    try {
      const result = await accion();
      setAviso(result.ok
        ? { tipo: 'ok', texto: textoOk }
        : { tipo: 'error', texto: textoErrorRol(result.error) });
      if (result.ok) setRecarga(n => n + 1);
    } catch (error) {
      console.error(error);
      setAviso({ tipo: 'error', texto: ERROR_GENERICO });
    }
  };

  // Roles are custom claims, set only on the server (docs/design.md §5.2).
  const updateUserRole = (id, newRole, adminRocoId = null) => ejecutar(
    () => setUserRole(id, newRole, newRole === 'rocoadmin' ? adminRocoId : null),
    'Rol cambiado. Esa persona tendrá que volver a iniciar sesión.',
  );

  // Blocking disables the account on the server (docs/design.md §5.1).
  const toggleBlockUser = (id, currentStatus) => ejecutar(
    () => setUserBlocked(id, !currentStatus),
    currentStatus ? 'Cuenta desbloqueada.' : 'Cuenta bloqueada y sesiones cerradas.',
  );

  const cerrarAviso = () => setAviso(null);

  return {
    rocodromos,
    usuarios,
    fotos,
    loading,
    aviso,
    cerrarAviso,
    updateUserRole,
    toggleBlockUser,
  };
}
