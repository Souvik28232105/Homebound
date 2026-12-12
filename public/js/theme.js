const themeNavToggle = document.getElementById("themeNavToggle");
const themeIcon = document.getElementById("themeIcon");

function updateThemeButton() {
    const isDark = document.documentElement.dataset.theme === "dark";

    if (themeIcon) {
        themeIcon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
    if (themeNavToggle) {
        themeNavToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
        themeNavToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
}

updateThemeButton();

if (themeNavToggle) {
    themeNavToggle.addEventListener("click", () => {
        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem("homebound-theme", nextTheme);
        updateThemeButton();
    });
}
