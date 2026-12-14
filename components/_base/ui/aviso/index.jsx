'use client';

import { X } from 'lucide-react';
import styles from './aviso.module.scss';

// Result of an action: { tipo: 'ok' | 'error', texto }. The live region stays mounted so screen
// readers announce each new message; errors are also alerts.
export default function Aviso({ aviso, onCerrar }) {
  return (
    <div className={styles.region} aria-live="polite">
      {aviso && (
        <p className={aviso.tipo === 'error' ? styles.error : styles.ok} role={aviso.tipo === 'error' ? 'alert' : undefined}>
          <span>{aviso.texto}</span>
          <button type="button" className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar aviso">
            <X size={16} aria-hidden="true" />
          </button>
        </p>
      )}
    </div>
  );
}
