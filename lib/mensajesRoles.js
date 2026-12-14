// Spanish text for the error codes returned by lib/actions/roles.js.
const MENSAJES = {
  forbidden: 'Tu sesión ya no tiene permisos de superadmin. Vuelve a iniciar sesión.',
  bad_request: 'La petición no es válida. Recarga la página e inténtalo de nuevo.',
  own_account: 'No puedes cambiar tu propio rol ni bloquear tu propia cuenta.',
  gym_required: 'Para hacer a alguien admin de rocódromo, elige su rocódromo en Gestión de roles (/admin-roles).',
  gym_not_found: 'Ese rocódromo ya no existe.',
  user_not_found: 'Ese usuario ya no existe.',
};

export const ERROR_GENERICO = 'No se ha podido guardar el cambio. Inténtalo de nuevo.';

export const textoErrorRol = (codigo) => MENSAJES[codigo] ?? ERROR_GENERICO;
