'use client';

import { useState } from 'react';
import { Search, UserCheck, Shield, Building } from 'lucide-react';
import Container from '@/components/_base/layout/container';
import Button from '@/components/_base/ui/button';
import Aviso from '@/components/_base/ui/aviso';
import styles from './adminRoles.module.scss';

export default function AdminRolesTemplate({ usuarios = [], rocodromos = [], aviso = null, onCerrarAviso, onUpdateUserRole }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleForm, setRoleForm] = useState({ rol: '', adminRocoId: '' });

  const filteredUsuarios = usuarios.filter(u => 
    u.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectUser = (u) => {
    setSelectedUser(u);
    setRoleForm({
      rol: u.rol || 'user',
      adminRocoId: u.adminRocoId || ''
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    // Keep the form open when the server refuses, so the choice can be corrected.
    const ok = await onUpdateUserRole(selectedUser.id, roleForm.rol, roleForm.adminRocoId);
    if (ok) setSelectedUser(null);
  };

  return (
    <div className={styles.pageWrapper}>
      <Container className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Gestión de roles de usuario</h1>
          <p className={styles.subtitle}>Asigna privilegios de SuperAdmin o vincula cuentas como RocoAdmin.</p>
        </header>

        <Aviso aviso={aviso} onCerrar={onCerrarAviso} />

        <div className={styles.layoutGrid}>
          <div className={styles.listCard}>
            <div className={styles.searchBar}>
              <Search size={18} />
              <input 
                type="search" 
                aria-label="Buscar usuario por nombre o email"
                placeholder="Buscar usuario por nombre o email..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className={styles.userList}>
              {filteredUsuarios.length === 0 ? (
                <p className={styles.emptyText}>No se encontraron usuarios.</p>
              ) : (
                filteredUsuarios.map(u => (
                  <button
                    type="button"
                    key={u.id}
                    className={`${styles.userItem} ${selectedUser?.id === u.id ? styles.userItemActive : ''}`}
                    aria-pressed={selectedUser?.id === u.id}
                    onClick={() => handleSelectUser(u)}
                  >
                    <div className={styles.userInfo}>
                      <span className={styles.userName}>{u.nombre || 'Sin nombre'}</span>
                      <span className={styles.userEmail}>{u.email}</span>
                    </div>
                    <span className={`${styles.roleBadge} ${styles[u.rol || 'user']}`}>
                      {u.rol || 'user'}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className={styles.editCard}>
            {selectedUser ? (
              <>
                <h2 className={styles.cardTitle}>
                  <UserCheck size={20} /> Modificar privilegios
                </h2>
                <div className={styles.selectedMeta}>
                  <p>Usuario: <strong>{selectedUser.nombre}</strong></p>
                  <p>Email: <span>{selectedUser.email}</span></p>
                </div>

                <form onSubmit={handleSave} className={styles.form}>
                  <div className={styles.inputGroup}>
                    <label htmlFor="rol-asignado"><Shield size={14} /> Rol asignado</label>
                    <select 
                      id="rol-asignado"
                      value={roleForm.rol} 
                      onChange={(e) => setRoleForm({ ...roleForm, rol: e.target.value })}
                    >
                      <option value="user">Usuario (Atleta)</option>
                      <option value="rocoadmin">Administrador de rocódromo (RocoAdmin)</option>
                      <option value="superadmin">Administrador global (SuperAdmin)</option>
                    </select>
                  </div>

                  {roleForm.rol === 'rocoadmin' && (
                    <div className={styles.inputGroup}>
                      <label htmlFor="rocodromo-vinculado"><Building size={14} /> Vincular rocódromo</label>
                      <select 
                        id="rocodromo-vinculado"
                        value={roleForm.adminRocoId} 
                        onChange={(e) => setRoleForm({ ...roleForm, adminRocoId: e.target.value })}
                        required
                      >
                        <option value="">Selecciona un centro...</option>
                        {rocodromos.map(r => (
                          <option key={r.id} value={r.id}>{r.nombre}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <Button type="submit" variant="primary" style={{ width: '100%', marginTop: '12px' }}>
                    Guardar cambios de rol
                  </Button>
                </form>
              </>
            ) : (
              <div className={styles.placeholderCard}>
                <UserCheck size={48} />
                <p>Selecciona un usuario de la lista de la izquierda para gestionar sus permisos y roles.</p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}