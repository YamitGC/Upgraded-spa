// Sistema de notificaciones tipo toast.
// Muestra mensajes temporales en la esquina inferior derecha sin interrumpir al usuario.

// Tipos disponibles: "success", "error", "info"
export function showToast(message, type = "success") {
    const container = document.querySelector("#toast-container");

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // Le damos un frame para que el navegador registre el elemento antes de animar
    requestAnimationFrame(() => toast.classList.add("toast-show"));

    // Lo removemos después de 3 segundos
    setTimeout(() => {
        toast.classList.remove("toast-show");
        toast.addEventListener("transitionend", () => toast.remove());
    }, 3000);
}
