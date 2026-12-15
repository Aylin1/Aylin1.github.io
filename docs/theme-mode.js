(() => {
  const key = "site-theme";
  const savedTheme = localStorage.getItem(key);
  const initialTheme = savedTheme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = initialTheme;

  document.addEventListener("DOMContentLoaded", () => {
    const navbar = document.querySelector("#navbarCollapse .navbar-nav.ms-auto");
    if (!navbar) {
      return;
    }

    const item = document.createElement("li");
    item.className = "nav-item theme-toggle-item";

    const toggle = document.createElement("button");
    toggle.className = "nav-link theme-toggle";
    toggle.type = "button";

    const applyTheme = (theme) => {
      document.documentElement.dataset.theme = theme;
      localStorage.setItem(key, theme);
      toggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
      toggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
      toggle.setAttribute("aria-pressed", String(theme === "light"));
    };

    toggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.dataset.theme;
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });

    item.append(toggle);
    navbar.append(item);
    applyTheme(initialTheme);
  });
})();
