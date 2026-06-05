// Maneja autenticación y sesión del usuario.

import { getUsers } from "./api.js";

// Intenta hacer login buscando el usuario en la base de datos.
// Retorna el objeto usuario si las credenciales son correctas, null si no.
export async function login(email, password) {
    const users = await getUsers();
    const match = users.find(u => u.email === email && u.password === password);

    if (!match) return null;

    // Guardamos la sesión en localStorage para que persista al refrescar
    localStorage.setItem("session", JSON.stringify(match));
    return match;
}

// Devuelve el usuario logueado o null si no hay sesión.
// La usan el router, el dashboard, y cualquier vista que necesite saber quién eres.
export function getSession() {
    const raw = localStorage.getItem("session");
    return raw ? JSON.parse(raw) : null;
}

// Limpia la sesión completamente
export function logout() {
    localStorage.removeItem("session");
}
