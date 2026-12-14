import Link from 'next/link';
import styles from './button.module.scss';

const clases = (variant, className) => `${styles.button} ${styles[variant]} ${className}`.trim();

// Every other prop (type, disabled, style, aria-*) reaches the <button>. The default type is
// "button", so a button inside a form submits only when it says type="submit".
export default function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button type={type} className={clases(variant, className)} {...props}>
      {children}
    </button>
  );
}

// A link that looks like a button. A <button> inside a <Link> is invalid HTML and takes two tab stops.
export function ButtonLink({ children, href, variant = 'primary', className = '', ...props }) {
  return (
    <Link href={href} className={clases(variant, className)} {...props}>
      {children}
    </Link>
  );
}
