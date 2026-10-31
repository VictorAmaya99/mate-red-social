// Misma regla que el backend (register.dto.ts / login.dto.ts).
export const REGEX_PASSWORD = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
export const MENSAJE_PASSWORD =
  'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número';
