/* ConstruEspinoza – transiciones entre secciones y páginas
   1. Intro: un panel cubre la pantalla, muestra la marca y se retira hacia arriba.
   2. Al navegar (menú, botones, enlaces internos): el panel sube, muestra el nombre
      del destino, se salta a la sección y el panel se retira.
   3. Enlaces a otras páginas del sitio: el panel cubre y luego se cambia de página. */
(() => {
  const root = document.documentElement;
  const pt = document.querySelector(".pt");
  if (!pt) { root.classList.remove("pt-init"); root.classList.add("ready"); return; }
  const label = pt.querySelector(".pt-label span");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const COVER = reduce ? 0 : 950;
  const LEAVE = reduce ? 0 : 1000;
  let busy = false;

  const names = { top: "Inicio", inicio: "Inicio", servicios: "Servicios", proyectos: "Proyectos",
    nosotros: "Nosotros", galeria: "Galería", contacto: "Contacto", main: "Inicio", recorrido: "Inicio" };

  const resetPanels = () => {
    pt.classList.add("reset");
    pt.classList.remove("leave", "cover");
    void pt.offsetWidth;
    pt.classList.remove("reset");
  };
  const cover = async (text) => {
    label.textContent = text;
    resetPanels();
    pt.classList.add("cover");
    await wait(COVER);
  };
  const leave = async () => {
    pt.classList.add("leave");
    pt.classList.remove("cover");
    root.classList.remove("pt-init");
    await wait(LEAVE);
    resetPanels();
  };

  /* 1. Intro al cargar la página */
  const intro = async () => {
    const heroImg = document.querySelector(".hero-bg img");
    const loaded = heroImg && !heroImg.complete ? new Promise((r) => { heroImg.onload = heroImg.onerror = r; }) : Promise.resolve();
    root.classList.add("pt-loading");
    await Promise.all([Promise.race([loaded, wait(2500)]), wait(reduce ? 0 : 1100)]);
    root.classList.remove("pt-loading");
    root.classList.add("ready");
    await leave();
  };
  intro();

  /* Volver con el botón "atrás" (página restaurada desde caché) */
  addEventListener("pageshow", (e) => { if (e.persisted) { resetPanels(); root.classList.remove("pt-init"); root.classList.add("ready"); busy = false; } });

  /* 2. y 3. Navegación */
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download") || a.classList.contains("skip")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    const samePage = url.pathname === location.pathname || (url.pathname.endsWith("/") && /\/index\.html$/.test(location.pathname)) || (/\/index\.html$/.test(url.pathname) && location.pathname.endsWith("/"));
    e.preventDefault();
    if (busy) return;
    busy = true;

    if (samePage && url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      const target = document.getElementById(id);
      if (!target) { busy = false; return; }
      await cover(names[id] || target.querySelector("h2")?.textContent || "ConstruEspinoza");
      document.dispatchEvent(new CustomEvent("pt:covered"));
      if (id === "top" || id === "inicio") scrollTo({ top: 0, behavior: "instant" });
      else target.scrollIntoView({ behavior: "instant", block: "start" });
      history.pushState(null, "", url.hash);
      requestAnimationFrame(() => document.dispatchEvent(new CustomEvent("pt:jumped")));
      await wait(reduce ? 0 : 150);
      await leave();
      busy = false;
    } else {
      const isHome = /\/(index\.html)?$/.test(url.pathname);
      await cover(isHome ? "Inicio" : (a.dataset.ptLabel || a.textContent.trim() || "ConstruEspinoza"));
      location.href = url.href;
    }
  });
})();
