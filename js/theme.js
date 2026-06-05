// Maneja el dark mode. Guarda la preferencia en localStorage para que persista.

const STORAGE_KEY = "theme";

export function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark") {
        document.body.classList.add("dark");
    }
}

export function toggleTheme() {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
}

export function isDarkMode() {
    return document.body.classList.contains("dark");
}
