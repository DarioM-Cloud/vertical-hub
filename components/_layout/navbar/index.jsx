'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, User, Users } from 'lucide-react';
import Button from '@/components/_base/ui/button';
import Container from '@/components/_base/layout/container';
import { useAuth } from '@/hooks/useAuth';
import styles from './navbar.module.scss';

export default function Navbar() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  // Shown to everyone, signed in or not: a visitor learns the feature exists and logs in to use it.
  const enEscaladores = pathname === '/escaladores' || pathname?.startsWith('/escaladores/');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const fotoActual = user?.fotoPerfil || user?.photoURL;

  return (
    <>
      <nav className={styles.navbar}>
        <Container className={styles.navContainer}>
          <Link href="/" className={styles.logo} onClick={closeMobileMenu}>
            Vertical<span>Hub</span>
          </Link>

          <div className={styles.actions}>
            <div className={styles.desktopLinks}>
              <Link href="/escaladores" className={`${styles.navLink} ${enEscaladores ? styles.active : ''}`}
                aria-current={enEscaladores ? 'page' : undefined}>
                Escaladores
              </Link>
            </div>
            <div className={styles.desktopAuth}>
              {!loading && (
                user ? (
                  <Link href="/perfil" className={styles.profileTrigger} aria-label="Mi perfil"
                    aria-current={pathname === '/perfil' ? 'page' : undefined}>
                    <div className={styles.avatarMini}>
                      {/* The link carries the name, so the picture and the icon are decorative. */}
                      {fotoActual ? (
                        <img src={fotoActual} alt="" />
                      ) : (
                        <User size={20} aria-hidden="true" />
                      )}
                    </div>
                  </Link>
                ) : (
                  <Link href="/login" style={{ textDecoration: 'none' }}>
                    <Button variant="primary">Iniciar sesión</Button>
                  </Link>
                )
              )}
            </div>

            <button
              type="button"
              className={styles.menuBtn}
              onClick={toggleMobileMenu}
              aria-label={isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="menu-movil"
            >
              {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </Container>
      </nav>

      <div id="menu-movil" className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <div className={styles.mobileLinks}>
          <Link href="/escaladores" className={styles.mobileNavLink} onClick={closeMobileMenu}
            aria-current={enEscaladores ? 'page' : undefined}>
            <Users size={20} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: 10 }} />
            Escaladores
          </Link>
        </div>
        <div className={styles.mobileAuthDivider} />
        <div className={styles.mobileAuth}>
          {!loading && (
            user ? (
              <Link 
                href="/perfil"
                className={styles.mobileProfileBtn}
                onClick={closeMobileMenu}
                style={{ textDecoration: 'none' }}
              >
                <div className={styles.avatarMini}>
                  {fotoActual ? (
                    <img src={fotoActual} alt="" />
                  ) : (
                    <User size={20} aria-hidden="true" />
                  )}
                </div>
                <span>Mi perfil ({user.displayName || user.nombre || 'Usuario'})</span>
              </Link>
            ) : (
              <Link href="/login" style={{ textDecoration: 'none', width: '100%' }} onClick={closeMobileMenu}>
                <Button variant="primary" style={{ width: '100%' }}>Iniciar sesión</Button>
              </Link>
            )
          )}
        </div>
      </div>
    </>
  );
}