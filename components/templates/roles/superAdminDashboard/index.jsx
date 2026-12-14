'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Search, Users, Image as ImageIcon, Lock, Unlock, ExternalLink } from 'lucide-react';
import Container from '@/components/_base/layout/container';
import Aviso from '@/components/_base/ui/aviso';
import styles from './superAdminDashboard.module.scss';

// Gyms are written only by the server (firestore.rules), so this panel reads them and links to
// each gym page. Real gyms enter with verified facts through scripts/migrate.mjs, and photos
// through scripts/fotos-ilustrativas.mjs (docs/design.md §9).
const TIPO = { directorio: 'Directorio', demo: 'Ejemplo' };

export default function SuperAdminDashboardTemplate({
  rocodromos = [],
  usuarios = [],
  fotos = [],
  aviso = null,
  onCerrarAviso,
  onUpdateUserRole,
  onToggleBlockUser,
}) {
  const [activeTab, setActiveTab] = useState('rocodromos');
  const [searchRoco, setSearchRoco] = useState('');
  const [searchUser, setSearchUser] = useState('');

  const rocosFiltrados = rocodromos.filter(r =>
    r.nombre?.toLowerCase().includes(searchRoco.toLowerCase())
  );

  const usuariosFiltrados = usuarios.filter(u =>
    u.email?.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.nombre?.toLowerCase().includes(searchUser.toLowerCase())
  );

  return (
    <div className={styles.pageWrapper}>
      <Container className={styles.container}>
        <header className={styles.dashboardHeader}>
          <div>
            <h1 className={styles.title}>Panel de control global</h1>
            <p className={styles.subtitle}>Superadministración de Vertical Hub</p>
          </div>
        </header>

        <Aviso aviso={aviso} onCerrar={onCerrarAviso} />

        <div className={styles.dashboardLayout}>
          <div className={styles.tabsContainer}>
            <button className={`${styles.tab} ${activeTab === 'rocodromos' ? styles.activeTab : ''}`} onClick={() => setActiveTab('rocodromos')}>
              <MapPin size={16} /> Rocódromos
            </button>
            <button className={`${styles.tab} ${activeTab === 'usuarios' ? styles.activeTab : ''}`} onClick={() => setActiveTab('usuarios')}>
              <Users size={16} /> Usuarios y roles
            </button>
            <button className={`${styles.tab} ${activeTab === 'fotos' ? styles.activeTab : ''}`} onClick={() => setActiveTab('fotos')}>
              <ImageIcon size={16} /> Banco de fotos
            </button>
          </div>

          <div className={styles.tabContent}>
            {activeTab === 'rocodromos' && (
              <div className={styles.card}>
                <div className={styles.cardHeaderWithSearch}>
                  <h2 className={styles.cardTitle}>Rocódromos ({rocodromos.length})</h2>
                  <div className={styles.searchBox}>
                    <Search size={16} />
                    <input type="text" placeholder="Buscar centro..." aria-label="Buscar centro" value={searchRoco} onChange={(e) => setSearchRoco(e.target.value)} />
                  </div>
                </div>
                <p className={styles.note}>
                  Los rocódromos reales entran solo con datos comprobados en su web, mediante el script de migración, y su contenido lo edita su staff desde su panel.
                </p>
                <ul className={styles.listArea}>
                  {rocosFiltrados.map((roco) => (
                    <li key={roco.id} className={styles.listItem}>
                      <div className={styles.itemInfo}>
                        <span className={styles.itemName}>{roco.nombre}</span>
                        <span className={styles.itemSub}>
                          {[roco.ciudad, TIPO[roco.tipo] ?? roco.tipo, roco.estado].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                      <Link href={`/rocodromos/${roco.id}`} className={styles.itemLink}>
                        Ver ficha<span className={styles.srOnly}> de {roco.nombre}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'usuarios' && (
              <div className={styles.card}>
                <div className={styles.cardHeaderWithSearch}>
                  <h2 className={styles.cardTitle}>Gestión de usuarios</h2>
                  <div className={styles.searchBox}>
                    <Search size={16} />
                    <input type="text" placeholder="Buscar por email o nombre..." value={searchUser} onChange={(e) => setSearchUser(e.target.value)} />
                  </div>
                </div>

                <div className={styles.tableContainer}>
                  <table className={styles.dataTable}>
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuariosFiltrados.map((u) => (
                        <tr key={u.id} className={u.bloqueado ? styles.rowBlocked : ''}>
                          <td>{u.nombre || 'Sin nombre'}</td>
                          <td>{u.email}</td>
                          <td>
                            <select
                              value={u.rol || 'user'}
                              onChange={(e) => onUpdateUserRole(u.id, e.target.value, u.adminRocoId)}
                              className={styles.roleSelect}
                              disabled={u.bloqueado}
                            >
                              <option value="user">Usuario estándar</option>
                              <option value="rocoadmin">Admin de rocódromo</option>
                              <option value="superadmin">Superadmin</option>
                            </select>
                          </td>
                          <td>
                            <span className={`${styles.statusBadge} ${u.bloqueado ? styles.blocked : styles.active}`}>
                              {u.bloqueado ? 'Bloqueado' : 'Activo'}
                            </span>
                          </td>
                          <td>
                            <button
                              className={`${styles.blockBtn} ${u.bloqueado ? styles.unlockAction : styles.lockAction}`}
                              onClick={() => onToggleBlockUser(u.id, u.bloqueado)}
                            >
                              {u.bloqueado ? <><Unlock size={14} /> Desbloquear</> : <><Lock size={14} /> Bloquear</>}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'fotos' && (
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Fotos de los rocódromos ({fotos.length})</h2>
                <p className={styles.note}>
                  Se suben y se cambian con el script de fotos ilustrativas, que guarda cada foto con su autor y su licencia.
                </p>
                {fotos.length === 0 ? (
                  <p className={styles.itemSub}>Ningún rocódromo tiene foto todavía.</p>
                ) : (
                  <ul className={styles.photoGrid}>
                    {fotos.map(f => (
                      <li key={f.rocodromoId} className={styles.photoCard}>
                        <div className={styles.photoThumbnail} style={{ backgroundImage: `url(${f.url})` }} aria-hidden="true"></div>
                        <div className={styles.photoDetails}>
                          <span className={styles.photoOrigin}>{f.rocodromo}</span>
                          {f.ilustrativa && <span className={styles.photoBadge}>Foto ilustrativa</span>}
                          <span className={styles.photoMeta}>
                            {f.autor} ·{' '}
                            {f.licenciaUrl ? (
                              <a href={f.licenciaUrl} target="_blank" rel="noopener noreferrer">{f.licencia}</a>
                            ) : f.licencia}
                          </span>
                          <a href={f.fuenteUrl} target="_blank" rel="noopener noreferrer" className={styles.itemLink}>
                            Fuente <ExternalLink size={12} aria-hidden="true" /><span className={styles.srOnly}> (se abre en otra pestaña)</span>
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
