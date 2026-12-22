/* ConstruEspinoza – interacciones */

/* ===== CONFIGURACIÓN =====
   WHATSAPP: número en formato internacional sin "+" ni espacios (p. ej. "593991234567").
             Si se rellena, aparece el botón de WhatsApp y el formulario envía por WhatsApp.
   FORM_ENDPOINT: URL de un servicio de formularios (p. ej. Formspree) que reenvía a su correo.
   CONTACT_EMAIL: abre el programa de correo del visitante con el mensaje listo.
   Prioridad: FORM_ENDPOINT → WHATSAPP → CONTACT_EMAIL → Messenger. */
const WHATSAPP = "59322633278";
const FORM_ENDPOINT = "";
const CONTACT_EMAIL = "";
const MESSENGER_URL = "https://m.me/100047026526222";

/* Botones de WhatsApp (ocultos hasta configurar el número) */
if (WHATSAPP) {
  const wa = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Hola ConstruEspinoza, quisiera información sobre ");
  document.querySelectorAll("[data-wa]").forEach((el) => { el.href = wa; el.hidden = false; });
  document.querySelectorAll("[data-wa-row]").forEach((el) => { el.hidden = false; });
}

document.documentElement.classList.add("js");

/* Títulos: revelar línea por línea */
document.querySelectorAll("main h2.reveal:not(.small-h)").forEach((h) => {
  h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((l, i) => `<span class="ln"><span style="transition-delay:${i * 90}ms">${l}</span></span>`).join("");
  h.classList.add("lines");
});

/* Header */
const header = document.querySelector(".site-header");
const navList = document.getElementById("nav-list");
const mobileBar = document.querySelector(".mobile-bar");
const contactSec = document.getElementById("contacto");
let lastY = 0;
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 20);
  // Header beim Runterscrollen ausblenden, beim Hochscrollen zeigen
  const jEl = document.querySelector(".journey");
  const inJourney = jEl && y < jEl.offsetTop + jEl.offsetHeight - innerHeight;
  if (!navList.classList.contains("open")) header.classList.toggle("hidden", !inJourney && y > 400 && y > lastY);
  lastY = y;
  if (mobileBar) {
    const r = contactSec.getBoundingClientRect();
    const inContact = r.top < innerHeight && r.bottom > 0;
    mobileBar.classList.toggle("show", window.scrollY > innerHeight * 0.6 && !inContact && !inJourney);
  }
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* Menú móvil */
const toggle = document.querySelector(".nav-toggle");
const setMenu = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".sr").textContent = open ? "Cerrar menú" : "Abrir menú";
  navList.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
  if (open) header.classList.remove("hidden");
  document.body.style.overflow = open ? "hidden" : "";
};
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
navList.addEventListener("click", (e) => { if (e.target.closest("a") && !document.querySelector(".pt")) setMenu(false); });
document.addEventListener("pt:covered", () => { if (navList.classList.contains("open")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && navList.classList.contains("open")) { setMenu(false); toggle.focus(); } });

/* Animación al desplazarse */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal, .img-reveal");
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const siblings = [...en.target.parentElement.children].filter((c) => c.classList.contains("reveal") || c.classList.contains("img-reveal"));
      en.target.style.transitionDelay = Math.min(siblings.indexOf(en.target), 5) * 70 + "ms";
      en.target.classList.add("in");
      io.unobserve(en.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  reveals.forEach((el) => io.observe(el));
} else reveals.forEach((el) => el.classList.add("in"));

/* Enlace activo en la navegación */
const links = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn)')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.hash === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

/* Filtros de proyectos */
const chips = document.querySelectorAll(".chip");
const items = document.querySelectorAll(".g-item");
chips.forEach((chip) => chip.addEventListener("click", () => {
  chips.forEach((c) => { c.classList.toggle("is-active", c === chip); c.setAttribute("aria-pressed", String(c === chip)); });
  const f = chip.dataset.filter;
  items.forEach((it) => it.classList.toggle("hide", f !== "all" && it.dataset.cat !== f));
}));

/* Lightbox */
const lb = document.getElementById("lightbox");
const lbImg = lb.querySelector("img");
const lbCap = lb.querySelector("figcaption");
let current = 0, lastFocus = null;
const visibleBtns = () => [...document.querySelectorAll(".g-item:not(.hide) .g-btn")];
const show = (i) => {
  const btns = visibleBtns();
  current = (i + btns.length) % btns.length;
  const b = btns[current], img = b.querySelector("img");
  lbImg.src = b.dataset.full; lbImg.alt = img.alt;
  lbCap.textContent = b.querySelector(".g-cap").innerText.replace(/\n+/g, " · ");
};
const openLb = (btn) => { lastFocus = btn; show(visibleBtns().indexOf(btn)); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-close").focus(); };
const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
document.querySelectorAll(".g-btn").forEach((b) => b.addEventListener("click", () => openLb(b)));
/* Proyectos seleccionados: abren la misma imagen de la galería */
document.querySelectorAll(".sel-btn").forEach((s) => s.addEventListener("click", () => {
  document.querySelector('.chip[data-filter="all"]').click();
  const g = document.querySelector('.g-btn[data-full="' + s.dataset.full + '"]');
  if (g) { openLb(g); lastFocus = s; }
}));
lb.querySelector(".lb-close").addEventListener("click", closeLb);
lb.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
lb.querySelector(".lb-next").addEventListener("click", () => show(current + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
document.addEventListener("keydown", (e) => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "Tab") { // mantener el foco dentro del diálogo
    const f = [...lb.querySelectorAll("button, .lb-ask")];
    const i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  }
});

/* Formulario de contacto */
const form = document.getElementById("contact-form");
const status = form.querySelector(".form-status");
const rules = {
  "f-name": (v) => v.trim().length >= 2 || "Por favor, indique su nombre.",
  "f-phone": (v) => /^[+\d][\d\s()-]{6,}$/.test(v.trim()) || "Indique un número de teléfono válido.",
  "f-mail": (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "El correo electrónico no es válido.",
  "f-msg": (v) => v.trim().length >= 10 || "Cuéntenos brevemente su proyecto (mín. 10 caracteres).",
};
const check = (id) => {
  const el = document.getElementById(id);
  const res = id === "f-ok" ? (el.checked || "Debe aceptar la política de privacidad.") : rules[id](el.value);
  const ok = res === true;
  el.setAttribute("aria-invalid", String(!ok));
  const err = document.getElementById(id + "-err");
  err.textContent = ok ? "" : res;
  ok ? el.removeAttribute("aria-describedby") : el.setAttribute("aria-describedby", id + "-err");
  return ok;
};
[...Object.keys(rules), "f-ok"].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("blur", () => { if (el.value || el.type === "checkbox") check(id); });
  el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(id); });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ids = [...Object.keys(rules), "f-ok"];
  const results = ids.map(check);
  if (results.includes(false)) { const bad = document.getElementById(ids[results.indexOf(false)]); form.showStep?.(bad); bad.focus(); return; }

  const d = Object.fromEntries(new FormData(form));
  const text = `Consulta desde la web\nNombre: ${d.nombre}\nTeléfono: ${d.telefono}\nCorreo: ${d.email || "-"}\nServicio: ${d.servicio}\nEspacio: ${d.espacio || "-"}\nSuperficie: ${d.superficie || "-"}\n\n${d.mensaje}`;
  const btn = form.querySelector("button[type=submit]");

  if (FORM_ENDPOINT) {
    btn.disabled = true; status.textContent = "Enviando…";
    try {
      const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      if (!r.ok) throw new Error();
      form.reset(); status.textContent = "¡Gracias! Recibimos su consulta y le contactaremos pronto.";
    } catch {
      status.innerHTML = 'No se pudo enviar. Llámenos al <a href="tel:+59322633278">+593 2-263-3278</a>.';
    } finally { btn.disabled = false; }
  } else if (WHATSAPP) {
    try { navigator.clipboard.writeText(text).catch(() => {}); } catch {}
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    status.innerHTML = `Se abrió WhatsApp con su mensaje listo: solo falta enviarlo. ¿No funcionó? Llámenos al <a href="tel:+59322633278">+593 2-263-3278</a> o pegue el mensaje en <a href="${MESSENGER_URL}" target="_blank" rel="noopener">Messenger</a>.`;
  } else if (CONTACT_EMAIL) {
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Consulta: " + d.servicio)}&body=${encodeURIComponent(text)}`;
    status.textContent = "Se abrió su programa de correo con el mensaje listo para enviar.";
  } else {
    try { await navigator.clipboard.writeText(text); } catch {}
    status.innerHTML = `Su mensaje fue copiado. <a href="${MESSENGER_URL}" target="_blank" rel="noopener">Abra Messenger</a> y péguelo, o llámenos al <a href="tel:+59322633278">+593 2-263-3278</a>.`;
    window.open(MESSENGER_URL, "_blank", "noopener");
  }
});

/* Recorrido: al desplazarse, la cámara entra en cada espacio (zoom + fundido) */
const journey = document.querySelector(".journey");
if (journey && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const zoom = journey.querySelector(".hero-zoom");
  const stage = journey.querySelector(".hero-stage");
  const heroUi = [...journey.querySelectorAll(".hero-cardwrap, .hero-bottom, .hero-shade, .hero-ill, .hero-hint, .hero-zoom .hdot")];
  const scriptEl = journey.querySelector(".script");
  const scenes = [zoom, ...journey.querySelectorAll(".scene")];
  const hud = journey.querySelector(".hud");
  const hudN = hud.querySelector(".hud-n b");
  const hudT = hud.querySelector(".hud-t");
  const dotsList = journey.querySelector(".hud-dots");
  const dots = [...dotsList.children];
  const skip = journey.querySelector(".hud-skip");
  const names = ["Inicio", "Techos", "Paredes", "Pisos"];
  const N = scenes.length;
  const inners = scenes.map((el, i) => {
    if (i === 0) return el;
    const inn = document.createElement("div");
    inn.className = "scene-in";
    while (el.firstChild) inn.appendChild(el.firstChild);
    el.appendChild(inn);
    return inn;
  });
  const shades = scenes.map((el) => { const sh = document.createElement("div"); sh.className = "scene-shade"; el.appendChild(sh); return sh; });
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let cur = -1, ticking = false;

  const render = () => {
    ticking = false;
    const total = journey.offsetHeight - innerHeight;
    const p = clamp(-journey.getBoundingClientRect().top / total, 0, 1);
    const raw = p * (N - 1);
    const i0 = Math.min(Math.floor(raw), N - 2);
    const s = i0 + clamp((raw - i0 - 0.1) / 0.8, 0, 1); // pequeñas pausas en cada espacio

    scenes.forEach((el, i) => {
      const d = s - i;
      const last = i === N - 1;
      let sc, clip = 0, vis, dim = 0;
      if (d >= 0) {
        const t = clamp(d, 0, 1);
        sc = last ? 1 : 1 + 0.1 * ease(t);
        dim = last ? 0 : 0.6 * t;
        vis = last || d < 1;
      } else {
        const e = clamp(d + 1, 0, 1);
        const k = ease(e);
        clip = (1 - k) * 100;
        sc = 1.08 - 0.08 * k;
        vis = e > 0;
      }
      const st = el.style;
      st.visibility = vis ? "visible" : "hidden";
      if (i > 0) {
        const c = clip.toFixed(3);
        st.transform = `translate3d(0,${c}%,0)`;
        inners[i].style.transform = `translate3d(0,-${c}%,0) scale(${sc.toFixed(4)})`;
        el.classList.toggle("on", d > -0.15 && d < 0.3);
      } else st.transform = `scale(${sc.toFixed(4)})`;
      shades[i].style.opacity = dim.toFixed(3);
    });

    const ui = 1 - smooth(0, 0.28, s);
    heroUi.forEach((el) => (el.style.opacity = ui.toFixed(3)));
    scriptEl.style.filter = `opacity(${ui.toFixed(3)})`;
    stage.style.opacity = (1 - smooth(0.12, 0.5, s)).toFixed(3);

    const show = s > 0.35 && p < 1;
    hud.classList.toggle("show", s > 0.35);
    dotsList.classList.toggle("show", s > 0.2);
    skip.classList.toggle("show", show);
    const k = Math.round(s);
    if (k !== cur) {
      cur = k;
      hudN.textContent = String(k).padStart(2, "0");
      hudT.textContent = names[k] || "";
      hudN.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 550, easing: "cubic-bezier(.22,.8,.24,1)" });
      dots.forEach((dot, j) => dot.classList.toggle("on", j === k));
    }
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } }, { passive: true });
  addEventListener("resize", render);
  render();
}

/* Tras saltar a una sección con la transición, mostrar el encabezado */
document.addEventListener("pt:jumped", () => { lastY = scrollY; header.classList.remove("hidden"); });

/* Vista previa de servicios que sigue al cursor */
(() => {
  const peek = document.querySelector(".svc-peek");
  if (!peek || !matchMedia("(hover:hover)").matches) return;
  const img = peek.querySelector("img");
  let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
  const at = (a) => { const r = a.getBoundingClientRect(); x = r.right - peek.offsetWidth / 2 - 20; y = r.top + r.height / 2; };
  const loop = () => { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; peek.style.left = cx + "px"; peek.style.top = cy + "px"; raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(loop) : 0; };
  document.querySelectorAll(".svc").forEach((a) => {
    a.addEventListener("mouseenter", (e) => { img.src = a.dataset.img; peek.classList.toggle("ill", a.hasAttribute("data-ill")); if (!peek.classList.contains("on")) { at(a); cx = x; cy = y; } at(a); if (!raf) raf = requestAnimationFrame(loop); peek.classList.add("on"); });
    a.addEventListener("mouseleave", () => peek.classList.remove("on"));
    a.addEventListener("mousemove", (e) => { at(a); if (!raf) raf = requestAnimationFrame(loop); });
  });
})();

/* Cursor acompañante */
(() => {
  const cur = document.querySelector(".cursor");
  if (!cur || !matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let x = -100, y = -100, cx = -100, cy = -100;
  addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cur.classList.add("on");
    const t = e.target.closest(".g-btn, .sel-btn, a, button, label, input, textarea");
    cur.classList.toggle("view", !!(t && t.matches(".g-btn, .sel-btn")));
    cur.classList.toggle("link", !!(t && !t.matches(".g-btn, .sel-btn")));
  }, { passive: true });
  document.addEventListener("mouseleave", () => cur.classList.remove("on"));
  const loop = () => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); };
  loop();
})();

/* Barra de progreso */
(() => {
  const bar = document.querySelector(".progress");
  if (!bar) return;
  let t = false;
  const set = () => { t = false; const m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? (scrollY / m).toFixed(4) : 0})`; };
  addEventListener("scroll", () => { if (!t) { t = true; requestAnimationFrame(set); } }, { passive: true });
  set();
})();

/* R: hero letters */
(() => { const g = document.querySelector(".giant [aria-hidden]"); if (!g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  g.innerHTML = [...g.textContent].map((c, i) => `<span class="gc"><b style="--i:${i}">${c}</b></span>`).join(""); g.parentElement.classList.add("chars"); })();

/* S: split heading lines into words */
document.querySelectorAll("h2.lines .ln>span").forEach((s, li) => {
  let n = li * 2; const walk = (node) => { [...node.childNodes].forEach((c) => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) { f.append(t); return; } const w = document.createElement("span"); w.className = "w"; w.innerHTML = `<i style="--w:${n++}"></i>`; w.firstChild.textContent = t; f.append(w); }); c.replaceWith(f); }
    else if (c.nodeType === 1 && c.tagName !== "BR") { if (c.classList.contains("sc")) { const w = document.createElement("span"); w.className = "w"; const i = document.createElement("i"); i.style.setProperty("--w", n++); c.replaceWith(w); i.append(c); w.append(i); } else walk(c); } }); };
  walk(s); });

/* T: parallax */
(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const els = [...document.querySelectorAll(".about-img, .sel-img")]; els.forEach((e) => e.classList.add("px"));
  let tick = false; const run = () => { tick = false; const vh = innerHeight;
    els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); e.style.setProperty("--par", (p * -r.height * .06).toFixed(1) + "px"); }); };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  els.forEach((e) => e.addEventListener("transitionend", () => e.classList.add("go"), { once: true })); run(); })();

/* U: magnetic buttons */
if (matchMedia("(hover:hover) and (pointer:fine)").matches) document.querySelectorAll(".btn-box, .hr-cta").forEach((b) => {
  b.style.transition += ",translate .5s cubic-bezier(.2,.85,.2,1)";
  b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 10}px ${((e.clientY - r.top) / r.height - .5) * 8}px`; });
  b.addEventListener("pointerleave", () => { b.style.translate = ""; }); });

/* V: marquee, faster while scrolling, follows scroll direction */
(() => { const t = document.querySelector(".mq-track"); if (!t) return; const red = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let x = 0, v = 0, dir = 1, ly = scrollY, w = 0, vis = false; const set = t.firstElementChild;
  const measure = () => { w = set.offsetWidth; }; measure(); addEventListener("resize", measure);
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(t);
  addEventListener("scroll", () => { const d = scrollY - ly; ly = scrollY; if (d) dir = d > 0 ? 1 : -1; v = Math.min(Math.abs(d) * .25, 14); }, { passive: true });
  const loop = () => { if (vis && !red) { x -= (0.6 + v) * dir; v *= .92; if (x <= -w) x += w; if (x > 0) x -= w; t.style.transform = `translate3d(${x}px,0,0)`; } requestAnimationFrame(loop); }; loop(); })();

/* W: lightbox counter, thumbnails, direction, swipe */
(() => { const lb = document.getElementById("lightbox"), img = lb.querySelector(".lb-stage img"), th = lb.querySelector(".lb-thumbs"), cnt = lb.querySelector(".lb-count");
  let last = -1;
  const sync = () => { const btns = [...document.querySelectorAll(".g-item:not(.hide) .g-btn")]; const src = img.getAttribute("src"); const i = btns.findIndex((b) => b.dataset.full === src);
    if (th.childElementCount !== btns.length || th.dataset.k !== btns.map((b) => b.dataset.full).join()) { th.dataset.k = btns.map((b) => b.dataset.full).join();
      th.innerHTML = btns.map((b, k) => `<li><button aria-label="Imagen ${k + 1}"><img src="${b.querySelector("img").src}" alt=""></button></li>`).join("");
      th.querySelectorAll("button").forEach((t, k) => t.addEventListener("click", () => btns[k].click() || null)); }
    th.querySelectorAll("button").forEach((t, k) => t.setAttribute("aria-current", k === i)); const cur = th.children[i]; cur && cur.scrollIntoView({ block: "nearest", inline: "center" });
    cnt.querySelector("b").textContent = String(i + 1).padStart(2, "0"); cnt.querySelector("span").textContent = String(btns.length).padStart(2, "0");
    img.classList.toggle("prev", last > -1 && (i < last && !(last === btns.length - 1 && i === 0) || (i === btns.length - 1 && last === 0)));
    img.style.animation = "none"; img.offsetWidth; img.style.animation = ""; last = i; };
  new MutationObserver(sync).observe(img, { attributes: true, attributeFilter: ["src"] });
  new MutationObserver(() => { if (lb.hidden) last = -1; }).observe(lb, { attributes: true, attributeFilter: ["hidden"] });
  let sx = null; lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 50) lb.querySelector(d < 0 ? ".lb-next" : ".lb-prev").click(); }); })();

/* X: mark filled valid fields */
document.querySelectorAll("#contact-form .field input:not([type=checkbox]):not([type=radio]), #contact-form .field textarea").forEach((el) => {
  const f = el.closest(".field"); const up = () => f.classList.toggle("ok", el.value.trim().length > (el.tagName === "TEXTAREA" ? 9 : 1) && el.checkValidity());
  el.addEventListener("input", up); el.addEventListener("blur", up); });

/* Y: back-to-top ring */
(() => { const t = document.querySelector(".to-top"); if (!t) return; let q = false;
  const up = () => { q = false; const m = document.documentElement.scrollHeight - innerHeight; const y = scrollY; t.style.setProperty("--p", m > 0 ? (y / m).toFixed(4) : 0); t.classList.toggle("on", y > innerHeight * 3.6); };
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(up); } }, { passive: true }); up(); })();

/* Z: numbered labels 01-05 */
(() => { const map = [["#servicios", "Servicios"], ["#proyectos", null], ["#materiales", null], ["#nosotros", null], ["#contacto", null]];
  map.forEach(([id, label], i) => { const s = document.querySelector(id); if (!s) return; const n = String(i + 1).padStart(2, "0");
    let el = s.querySelector(".kicker, h2.small-h");
    if (!el) { const intro = s.querySelector(".intro"); if (!intro) return; el = document.createElement("p"); el.className = "kicker intro-k"; el.textContent = label; intro.prepend(el); if (window.__io) window.__io.observe(el); }
    const txt = el.textContent; el.classList.add("sec-idx"); el.innerHTML = `<span class="ix">${n}</span><span class="ixl" aria-hidden="true"></span><span>${txt}</span>`;
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { el.classList.add("drawn"); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" }); io.observe(el); }); })();

/* AF: smooth gallery filtering (FLIP) */
(() => { const gal = document.querySelector(".gallery"); if (!gal || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const items = [...gal.querySelectorAll(".g-item")];
  document.addEventListener("click", (e) => { const chip = e.target.closest(".chip"); if (!chip || chip.classList.contains("is-active")) return;
    const before = new Map(items.map((it) => [it, it.classList.contains("hide") ? null : it.getBoundingClientRect()]));
    requestAnimationFrame(() => {
      items.forEach((it) => { if (it.classList.contains("hide")) return; const a = before.get(it), b = it.getBoundingClientRect();
        it.getAnimations().forEach((x) => x.cancel());
        if (!a) { it.animate([{ opacity: 0, transform: "translateY(30px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: 120 + Math.random() * 120, easing: "cubic-bezier(.2,.85,.2,1)", fill: "backwards" }); return; }
        const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(sx - 1) < .01) return;
        it.animate([{ transformOrigin: "0 0", transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 700, easing: "cubic-bezier(.2,.85,.2,1)" }); }); }); }, true); })();

/* AH: CTA scroll zoom */
(() => { const s = document.querySelector(".cta"); if (!s || matchMedia("(prefers-reduced-motion: reduce)").matches) return; let q = false;
  const up = () => { q = false; const r = s.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height * .5))); s.style.setProperty("--cp", p.toFixed(4)); };
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(up); } }, { passive: true }); up(); })();

/* AP: scroll-highlighted paragraphs */
(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ps = [...document.querySelectorAll("#nosotros .about-copy > p:not(.kicker), #servicios .intro > p:not(.kicker)")];
  const sets = ps.map((p) => { p.classList.add("hl"); p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="hl-w">${w}</span>`).join(" "); return [p, [...p.querySelectorAll(".hl-w")]]; });
  let q = false; const up = () => { q = false; const vh = innerHeight;
    sets.forEach(([p, ws]) => { const r = p.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
      const t = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5 + r.height * .3))); const n = Math.round(t * ws.length);
      ws.forEach((w, i) => w.classList.toggle("on", i < n)); }); };
  addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(up); } }, { passive: true }); addEventListener("resize", up); up(); })();

/* AT: gallery swipe progress */
(() => { const g = document.querySelector(".gallery"); if (!g) return;
  const bar = document.createElement("div"); bar.className = "g-bar"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = '<span><b>01</b> / <em>10</em></span><i><b></b></i><span>Desliza →</span>'; g.after(bar);
  const up = () => { const it = [...g.querySelectorAll(".g-item:not(.hide)")]; if (!it.length) return; const max = g.scrollWidth - g.clientWidth;
    const p = max > 0 ? g.scrollLeft / max : 1; const idx = Math.min(it.length, Math.round(p * (it.length - 1)) + 1);
    bar.style.setProperty("--gp", Math.max(.06, (idx) / it.length)); bar.querySelector("span b").textContent = String(idx).padStart(2, "0"); bar.querySelector("em").textContent = String(it.length).padStart(2, "0"); bar.querySelector("em").style.fontStyle = "normal"; };
  g.addEventListener("scroll", () => requestAnimationFrame(up), { passive: true });
  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => { g.scrollTo({ left: 0 }); setTimeout(up, 50); }));
  addEventListener("resize", up); up(); })();

/* AU: add thumbnails from data-img */
document.querySelectorAll(".svc[data-img]").forEach((a) => { const w = document.createElement("span"); w.className = "svc-th"; w.setAttribute("aria-hidden", "true"); const im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.src = a.dataset.img; w.append(im); if (a.hasAttribute("data-ill")) { const l = document.createElement("small"); l.textContent = "Ilustrativa"; w.append(l); } a.append(w); });

/* BA: hero mouse parallax */
(() => { const h = document.querySelector(".hero"); if (!h || !matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0, mx = 0, my = 0;
  addEventListener("pointermove", (e) => { if (scrollY > innerHeight * 1.2) return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; h.style.setProperty("--mx", mx.toFixed(3)); h.style.setProperty("--my", my.toFixed(3)); }); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { h.style.setProperty("--mx", 0); h.style.setProperty("--my", 0); }); })();

/* BB: lightbox opens from the clicked picture */
(() => { const lb = document.getElementById("lightbox"); if (!lb || !matchMedia("(min-width:821px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const img = lb.querySelector(".lb-stage img") || lb.querySelector("img"); let from = null;
  document.addEventListener("click", (e) => { const b = e.target.closest(".g-btn, .sel-btn"); if (!b || b.closest(".lb-thumbs")) return; const i = b.querySelector("img"); from = i ? i.getBoundingClientRect() : null; }, true);
  new MutationObserver(() => { if (lb.hidden || !from) return; const f = from; from = null;
    const go = () => { const t = img.getBoundingClientRect(); if (!t.width) return; img.getAnimations().forEach((a) => a.cancel()); img.style.animation = "none";
      const sx = f.width / t.width, sy = f.height / t.height, s = Math.max(sx, sy);
      img.animate([{ transformOrigin: "0 0", transform: `translate(${f.left - t.left}px,${f.top - t.top}px) scale(${sx},${sy})`, clipPath: "inset(0)" , opacity: 1 }, { transformOrigin: "0 0", transform: "none", clipPath: "inset(0)", opacity: 1 }], { duration: 650, easing: "cubic-bezier(.2,.85,.2,1)" });
      lb.querySelectorAll("figcaption, .lb-thumbs, .lb-count, .lb-nav, .lb-close").forEach((el, k) => el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: 300 + k * 40, easing: "ease-out", fill: "backwards" }));
      };
    img.complete ? requestAnimationFrame(go) : img.addEventListener("load", () => requestAnimationFrame(go), { once: true }); }).observe(lb, { attributes: true, attributeFilter: ["hidden"] }); })();

/* BC: nav pill follows the active section */
(() => { const ul = document.getElementById("nav-list"); if (!ul || !matchMedia("(min-width:1181px)").matches) return;
  const pill = document.createElement("li"); pill.className = "nav-pill"; pill.setAttribute("aria-hidden", "true"); ul.prepend(pill); ul.classList.add("has-pill");
  const place = () => { const a = ul.querySelector("a.active"); if (!a || a.offsetParent === null) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1; pill.style.width = a.offsetWidth + "px"; pill.style.height = a.offsetHeight + "px"; pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`; };
  new MutationObserver(place).observe(ul, { subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", place); document.fonts && document.fonts.ready.then(place); place(); })();

/* BF: on computers, clicking the phone number copies it */
(() => { if (!matchMedia("(hover:hover) and (pointer:fine)").matches || !navigator.clipboard) return;
  const t = document.createElement("div"); t.className = "copy-toast"; t.setAttribute("role", "status"); document.body.append(t); let tm;
  document.querySelectorAll('.big-phone, .ft-tel, .ft-cols a[href^="tel:"]').forEach((a) => { if (a.classList.contains("big-phone")) a.dataset.copyHint = "Clic para copiar el número";
    a.addEventListener("click", (e) => { e.preventDefault(); const num = a.getAttribute("href").replace("tel:", "");
      navigator.clipboard.writeText("+593 2-263-3278").then(() => { t.textContent = "Número copiado: +593 2-263-3278"; t.classList.add("on"); clearTimeout(tm); tm = setTimeout(() => t.classList.remove("on"), 2400); }).catch(() => { location.href = "tel:" + num; }); }); }); })();

/* BJ: mark final form messages */
(() => { const st = document.querySelector("#contact-form .form-status"); if (!st) return;
  new MutationObserver(() => { const t = st.textContent.trim(); const done = t && !/^Enviando/.test(t) && !/^(Por favor|Revise|Corrija|No se pudo)/.test(t);
    st.classList.remove("done"); if (done) { void st.offsetWidth; st.classList.add("done"); } }).observe(st, { childList: true, characterData: true, subtree: true }); })();

/* BK: split footer heading into words */
(() => { const h = document.querySelector(".ft-lead"); if (!h) return; let n = 0;
  h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((l) => l.trim().split(/\s+/).map((w) => `<span class="fw"><i style="--w:${n++}">${w}</i></span>`).join(" ")).join("<br>");
  const top = h.closest(".ft-top"); const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { h.classList.add("in"); top.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -15% 0px" }); io.observe(h); })();

/* BL: fade in lazy pictures when they arrive */
document.querySelectorAll('main img[loading="lazy"]').forEach((im) => { if (im.complete && im.naturalWidth) return; im.classList.add("ld-wait");
  const done = () => { im.classList.add("ld-fade"); requestAnimationFrame(() => im.classList.remove("ld-wait")); setTimeout(() => im.classList.remove("ld-fade"), 1000); };
  im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); });

/* BN: material tabs */
(() => { const tabs = [...document.querySelectorAll(".mt-tab")]; if (!tabs.length) return; const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  const sel = (i, focus) => { const prev = tabs.findIndex(t => t.classList.contains("on")); tabs.forEach((t, k) => { const on = k === i; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; panels[k].classList.toggle("on", on); panels[k].classList.toggle("back", on && i < prev); }); if (focus) tabs[i].focus(); const st = tabs[i].parentElement; if (st.scrollWidth > st.clientWidth) st.scrollTo({ left: tabs[i].offsetLeft - st.offsetLeft - 20, behavior: "smooth" }); };
  tabs.forEach((t, i) => { t.addEventListener("click", () => sel(i)); t.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); sel((i + 1) % tabs.length, true); } if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); sel((i - 1 + tabs.length) % tabs.length, true); } }); });
  sel(0); })();

/* BV: soft light following the cursor outside the hero */
(() => { if (!matchMedia("(hover:hover) and (pointer:fine) and (min-width:821px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const g = document.createElement("div"); g.className = "glow"; g.setAttribute("aria-hidden", "true"); document.body.append(g);
  const jr = document.querySelector(".journey"); let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, run = false;
  const tick = () => { x += (tx - x) * .12; y += (ty - y) * .12; g.style.transform = `translate3d(${x}px,${y}px,0)`; if (Math.abs(tx - x) + Math.abs(ty - y) > .5) requestAnimationFrame(tick); else run = false; };
  addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; const inHero = jr && jr.getBoundingClientRect().bottom > innerHeight * .5; g.classList.toggle("on", !inHero); if (!run) { run = true; requestAnimationFrame(tick); } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => g.classList.remove("on")); })();

// BZ: service lines draw in
(() => {
  const list = document.querySelector(".svc-list"); if (!list || !("IntersectionObserver" in window)) return;
  if (getComputedStyle(list.querySelector(".svc")).position === "static") return;
  list.classList.add("dl");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = [...list.children].indexOf(e.target.closest("li") || e.target); setTimeout(() => e.target.classList.add("drawn"), 90 * Math.max(0, i % 3)); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  list.querySelectorAll(".svc").forEach(s => io.observe(s));
})();

// CI: footer wordmark rises in
(() => {
  const w = document.querySelector(".ft-word"); if (!w) return;
  if (!("IntersectionObserver" in window)) { w.classList.add("in"); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { w.classList.add("in"); io.disconnect(); } }), { threshold: .35 });
  io.observe(w);
})();

/* R18-A: plan / built slider */
(() => { const f = document.querySelector(".ba"); if (!f) return;
  const r = f.querySelector(".ba-r"), l1 = f.querySelector(".ba-l1"), l2 = f.querySelector(".ba-l2"), spots = [...f.querySelectorAll(".spot")];
  let raf = 0, p = 45, sx = null;
  const set = (v, sync = true) => { p = Math.min(100, Math.max(0, v)); f.style.setProperty("--p", p.toFixed(2) + "%");
    if (sync) r.value = Math.round(p); r.setAttribute("aria-valuetext", Math.round(100 - p) + " % de la obra visible");
    l1.style.opacity = p < 14 ? 0 : 1; l2.style.opacity = p > 86 ? 0 : 1;
    const w = f.clientWidth; spots.forEach((s) => s.classList.toggle("off", s.offsetLeft / w * 100 < p + 1)); };
  const stop = () => { cancelAnimationFrame(raf); f.classList.add("ran"); };
  const at = (e) => { const b = f.getBoundingClientRect(); return (e.clientX - b.left) / b.width * 100; };
  const glide = (to, ms) => { stop(); const a = p, t0 = performance.now(); const go = (t) => { const k = Math.min(1, (t - t0) / ms), q = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; set(a + (to - a) * q); if (k < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
  f.addEventListener("pointerdown", (e) => { if (e.button) return; f.setPointerCapture(e.pointerId); stop(); if (e.pointerType === "mouse") { f.classList.add("drag"); glide(at(e), 260); } else sx = e.clientX; });
  f.addEventListener("pointermove", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 10) { sx = null; f.classList.add("drag"); } if (!f.classList.contains("drag")) return; if (e.pointerType === "mouse" && Math.abs(e.movementX) < 1) return; stop(); set(at(e)); });
  ["pointerup", "pointercancel"].forEach((n) => f.addEventListener(n, () => { sx = null; f.classList.remove("drag"); }));
  r.addEventListener("input", () => { stop(); set(+r.value, false); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { set(45); return; }
  set(100); const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); setTimeout(() => { if (!f.classList.contains("ran")) glide(45, 2200); }, 900); }, { threshold: .45 }); io.observe(f); })();

/* R18-B: guided enquiry */
(() => { const steps = [...form.querySelectorAll(".fs")]; if (!steps.length) return;
  const nav = [...form.querySelectorAll(".fs-nav button")]; let cur = 0;
  const val = (n) => form.querySelector(`input[name="${n}"]:checked`)?.value;
  const sum = () => { const t = [val("servicio"), val("espacio"), val("superficie")]; form.querySelectorAll(".fs-sum").forEach((s, i) => { s.replaceChildren("Su consulta: "); const b = document.createElement("b"); b.textContent = t.slice(0, i ? 3 : 1).filter((v) => v && v !== "No lo sé").join(" · "); s.append(b); }); };
  const wrap = form.querySelector(".fs-wrap"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let grow;
  const go = (i, focus) => { const h0 = wrap.offsetHeight, moved = i !== cur; cur = i; steps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("past", k < i); });
    nav.forEach((b, k) => { b.classList.toggle("on", k === i); b.classList.toggle("past", k < i); k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); }); sum();
    grow?.cancel(); if (moved && !calm && wrap.animate) grow = wrap.animate([{ height: h0 + "px", overflow: "clip" }, { height: wrap.offsetHeight + "px", overflow: "clip" }], { duration: 480, easing: "cubic-bezier(.2,.85,.2,1)" });
    if (focus) { const t = form.getBoundingClientRect().top; if (t < 70) scrollBy({ top: t - 100, behavior: "smooth" }); steps[i].querySelector("input, textarea").focus({ preventScroll: true }); } };
  const to = (i) => { if (i > 1 && cur < 2 && !check("f-msg")) { go(1); document.getElementById("f-msg").focus(); return; } go(i, true); };
  form.showStep = (el) => go(steps.findIndex((s) => s.contains(el)));
  nav.forEach((b, i) => b.addEventListener("click", () => to(i)));
  form.querySelectorAll(".fs-next").forEach((b) => b.addEventListener("click", () => to(cur + 1)));
  form.querySelectorAll(".fs-back").forEach((b) => b.addEventListener("click", () => to(cur - 1)));
  form.addEventListener("change", sum); form.addEventListener("reset", () => setTimeout(() => go(0)));
  /* los enlaces de servicios y materiales llegan con el servicio ya elegido */
  document.querySelectorAll(".svc, .mt-txt .arrow-link").forEach((a) => { const name = (a.querySelector(".svc-t") || a.parentElement.querySelector("h3")).textContent.trim();
    const r = [...form.querySelectorAll('input[name="servicio"]')].find((x) => x.value === name); if (r) a.addEventListener("click", () => { r.checked = true; go(1); }); });
  if (matchMedia("(max-width:820px)").matches) document.querySelectorAll('.svc, .mt-txt .arrow-link, .mb-quote').forEach((a) => a.setAttribute("href", "#contact-form"));
  go(0); })();

/* R20: fill the enquiry from other parts of the page */
form.prefill = (service, text) => { const m = document.getElementById("f-msg"); const r = [...form.querySelectorAll('input[name="servicio"]')].find((x) => x.value === service); if (r) r.checked = true;
  if (!m.value.trim() || m.value === m.dataset.auto) { m.value = m.dataset.auto = text; m.dispatchEvent(new Event("input", { bubbles: true })); } form.showStep?.(m); };

/* R20-H: light simulator */
(() => { const s = document.querySelector(".luz"); if (!s) return; const st = s.querySelector(".lz-stage"), bs = [...s.querySelectorAll(".lz-b")], dim = s.querySelector("input"), txt = s.querySelector(".lz-txt"); let z = 1;
  bs.forEach((b) => { b.style.setProperty("--c", b.querySelector("i").style.background);
    b.addEventListener("click", () => { bs.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); txt.textContent = b.dataset.t;
      const n = st.querySelector(`[data-k="${b.dataset.k}"]`); if (n.classList.contains("on")) return; const old = st.querySelector(".lz.on"); st.querySelectorAll(".lz:not(.lz-off)").forEach((l) => { if (l !== n && l !== old) l.style.zIndex = 0; }); old.style.zIndex = 1; n.style.zIndex = 2;
      n.classList.add("on"); clearTimeout(z); z = setTimeout(() => st.querySelectorAll(".lz.on").forEach((l) => l !== n && l.classList.remove("on")), 1050);
      if (+dim.value < 15) { dim.value = 100; set(); } }); });
  const set = () => { const v = +dim.value; st.style.setProperty("--off", (1 - Math.pow(v / 100, .8)).toFixed(3)); dim.style.setProperty("--v", v + "%"); };
  st.querySelector(".lz-off").style.zIndex = 3; dim.addEventListener("input", set);
  s.querySelector(".lz-ask").addEventListener("click", () => { const b = s.querySelector(".lz-b.on"); form.prefill("Otro", "Me interesa iluminación LED: luz " + b.textContent.trim().toLowerCase() + "."); });
  if (matchMedia("(max-width:820px)").matches) s.querySelector(".lz-ask").setAttribute("href", "#contact-form"); })();

/* R20-I: "something like this" from the lightbox */
(() => { const a = lb.querySelector(".lb-ask"), ref = form.querySelector(".fs-ref"), m = document.getElementById("f-msg"); if (!a) return;
  a.addEventListener("click", () => { const b = visibleBtns()[current], name = b.querySelector(".g-cap b").textContent.trim(), sub = b.querySelector(".g-cap").textContent.replace(b.querySelector(".g-cap b").textContent, "").trim();
    ref.querySelector("img").src = b.dataset.full; ref.querySelector("b").textContent = name; ref.hidden = false; lastFocus = null; closeLb();
    form.prefill(b.closest(".g-item").dataset.cat === "pvc" ? "PVC" : "Gypsum", `Me gustaría algo parecido a "${name}" (${sub}) de su galería.`); });
  const drop = () => { ref.hidden = true; if (m.value === m.dataset.auto) m.value = ""; }; ref.querySelector("button").addEventListener("click", () => { drop(); m.focus(); }); form.addEventListener("reset", () => { ref.hidden = true; }); })();

/* R21-M: from the need to the material */
(() => { const rm = document.querySelector(".rm"), mt = document.querySelector(".mt"); if (!rm) return; rm.hidden = false;
  const tabs = [...mt.querySelectorAll(".mt-tab")], bs = [...rm.querySelectorAll(".rm-b")], out = rm.querySelector(".rm-out");
  const names = tabs.map((t) => t.lastChild.textContent.trim()); tabs.forEach((t) => { const s = document.createElement("span"); s.className = "fit"; s.setAttribute("aria-hidden", "true"); s.textContent = "Le sirve"; t.append(s); });
  bs.forEach((b) => b.addEventListener("click", () => { const m = b.dataset.m.split(",").map(Number); bs.forEach((x) => x.setAttribute("aria-pressed", x === b)); mt.classList.add("picked"); tabs.forEach((t, i) => t.classList.toggle("fits", m.includes(i)));
    out.replaceChildren("Le sirve: "); m.forEach((i, k) => { if (k) out.append(" o "); const s = document.createElement("b"); s.textContent = names[i]; out.append(s); }); out.append(m.length > 1 ? ". Compare los dos abajo." : ".");
    if (!tabs[m[0]].classList.contains("on")) tabs[m[0]].click(); })); })();

/* WhatsApp button waits until the start screen is gone */
(() => { const f = document.querySelector(".wa-float"), h = document.querySelector(".hero"); if (!f || f.hidden) return; document.documentElement.classList.add("has-wa"); let q = false;
  const up = () => { q = false; f.classList.toggle("on", scrollY > innerHeight * .9); }; addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(up); } }, { passive: true }); up(); })();
