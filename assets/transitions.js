/* ConstruEspinoza – transiciones entre secciones y páginas
   1. Intro: un panel cubre la pantalla, muestra la marca y se retira hacia arriba.
   2. Al navegar (menú, botones, enlaces internos): tres capas suben, muestran el nombre
      del destino letra por letra, se salta a la sección y las capas se retiran
      mientras la página entra desde abajo.
   3. Enlaces a otras páginas del sitio: las capas cubren y luego se cambia de página. */
(() => {
  const root = document.documentElement;
  const pt = document.querySelector(".pt");
  if (!pt) { root.classList.remove("pt-init"); root.classList.add("ready"); return; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const cssMs = (name, def) => { const v = parseInt(getComputedStyle(pt).getPropertyValue(name), 10); return Number.isFinite(v) ? v : def; };
  const COVER = reduce ? 0 : cssMs("--pt-cover", 400);
  const LEAVE = reduce ? 0 : cssMs("--pt-leave", 480);
  let busy = false;

  /* Capas y elementos adicionales */
  const panel = pt.querySelector(".pt-panel");
  if (!pt.querySelector(".pt-mid")) {
    const mid = document.createElement("div");
    mid.className = "pt-mid";
    pt.querySelector(".pt-gold").after(mid);
  }
  const mark = pt.querySelector(".pt-mark");
  if (mark && !mark.querySelector("svg")) {
    mark.innerHTML = '<svg viewBox="0 0 46 46"><rect x="1" y="16" width="29" height="29"/><rect x="16" y="1" width="29" height="29"/></svg>';
  }
  let num = pt.querySelector(".pt-num");
  if (!num) {
    num = document.createElement("span");
    num.className = "pt-num";
    pt.querySelector(".pt-label").before(num);
  }
  const label = pt.querySelector(".pt-label span");

  const names = { top: "Inicio", inicio: "Inicio", servicios: "Servicios", materiales: "Materiales", proyectos: "Proyectos",
    nosotros: "Nosotros", galeria: "Galería", contacto: "Contacto", "contact-form": "Contacto", main: "Inicio", recorrido: "Inicio" };
  const order = ["inicio", "servicios", "proyectos", "materiales", "nosotros", "galeria", "contacto"];

  const setLabel = (text, id) => {
    label.setAttribute("aria-label", text);
    label.innerHTML = [...text].map((ch, i) => `<b class="c" style="--d:${i}">${ch === " " ? "&nbsp;" : ch}</b>`).join("");
    const k = order.indexOf(id === "top" || id === "main" || id === "recorrido" ? "inicio" : id);
    num.textContent = k >= 0 ? `${String(k + 1).padStart(2, "0")} — ${String(order.length).padStart(2, "0")}` : "";
  };
  setLabel(label.textContent.trim() || "ConstruEspinoza", "");

  const resetPanels = () => {
    pt.classList.add("reset");
    pt.classList.remove("leave", "cover");
    void pt.offsetWidth;
    pt.classList.remove("reset");
  };
  const cover = async (text, id) => {
    setLabel(text, id);
    resetPanels();
    pt.classList.add("cover");
    if (!reduce) root.classList.add("pt-out");
    await wait(COVER);
  };
  const leave = async (fromJump) => {
    root.classList.remove("pt-out");
    if (fromJump && !reduce) {
      root.classList.add("pt-in-start");
      void root.offsetWidth;
      root.classList.remove("pt-in-start");
      root.classList.add("pt-in");
    }
    pt.classList.add("leave");
    pt.classList.remove("cover");
    root.classList.remove("pt-init");
    await wait(LEAVE);
    root.classList.remove("pt-in");
    resetPanels();
  };

  /* 1. Intro al cargar la página */
  const intro = async () => {
    const heroImg = document.querySelector(".hero-bg img");
    const loaded = heroImg && !heroImg.complete ? new Promise((r) => { heroImg.onload = heroImg.onerror = r; }) : Promise.resolve();
    root.classList.add("pt-loading");
    await Promise.all([Promise.race([loaded, wait(1200)]), wait(reduce ? 0 : 650)]);
    root.classList.remove("pt-loading");
    root.classList.add("ready");
    await leave(false);
  };
  intro();

  /* Volver con el botón "atrás" (página restaurada desde caché) */
  addEventListener("pageshow", (e) => { if (e.persisted) { resetPanels(); root.classList.remove("pt-init", "pt-out", "pt-in"); root.classList.add("ready"); busy = false; } });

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
      await cover(names[id] || target.querySelector("h2")?.textContent || "ConstruEspinoza", id);
      document.dispatchEvent(new CustomEvent("pt:covered"));
      root.classList.remove("pt-out");
      if (id === "top" || id === "inicio") scrollTo({ top: 0, behavior: "instant" });
      else target.scrollIntoView({ behavior: "instant", block: "start" });
      history.pushState(null, "", url.hash);
      requestAnimationFrame(() => document.dispatchEvent(new CustomEvent("pt:jumped")));
      await wait(reduce ? 0 : 60);
      await leave(true);
      busy = false;
    } else {
      const isHome = /\/(index\.html)?$/.test(url.pathname);
      await cover(isHome ? "Inicio" : (a.dataset.ptLabel || a.textContent.trim() || "ConstruEspinoza"), isHome ? "inicio" : "");
      location.href = url.href;
    }
  });
})();
