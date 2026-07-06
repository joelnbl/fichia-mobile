const ERROR_MESSAGES: Record<string, string> = {
  "User already registered": "Este usuario ya está registrado.",
  "Invalid login credentials": "Correo o contraseña incorrectos.",
  "Email not confirmed": "Debes confirmar tu correo antes de iniciar sesión.",
  "Password should be at least 6 characters":
    "La contraseña debe tener al menos 6 caracteres.",
  "Unable to validate email address: invalid format":
    "El formato del correo no es válido.",
  "Invalid email address": "El correo electrónico no es válido.",
};

export function translateAuthError(message: string): string {
  const translated = ERROR_MESSAGES[message];
  if (!translated) {
    console.warn("[translateAuthError] Mensaje sin traducir:", message);
  }
  return translated ?? "Ha ocurrido un error inesperado. Inténtalo de nuevo.";
}
