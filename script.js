/* ==========================================================================
   KEVISUAL : comportement du site
   Le contenu se modifie dans data.js, pas besoin de toucher à ce fichier.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const byId = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));

  /* ---------- Outils ---------- */
  const PLAY = '<svg class="play-ico" viewBox="0 0 9 11" aria-hidden="true"><path d="M0 0l9 5.5L0 11z"/></svg>';
  const MARK = '<svg aria-hidden="true"><use href="#mark"/></svg>';
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Typographie française : espace insécable avant : ; ! ?
  const fr = (s = "") => esc(s).replace(/ ([:;!?])/g, " $1");
  const nb = (s = "") => esc(s).replace(/ /g, " ");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée */ } },
  };

  /* ---------- Titres des vidéos (récupérés sur YouTube s’ils sont vides) ---------- */
  const titleCache = store.get("kv-titles") || {};
  const titleOf = (id) => (VIDEOS[id] && VIDEOS[id].title) || titleCache[id] || "Vidéo YouTube";
  const fmtViews = (n) => {
    if (!n) return "";
    if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(".", ",").replace(",0", "")} M vues`;
    if (n >= 1e3) return `${Math.round(n / 1e3)} k vues`;
    return `${n} vues`;
  };
  const clientOf = (id) => { const v = VIDEOS[id] || {}; return byId[v.project] ? byId[v.project].name : (v.client || ""); };

  function jsonp(url) {
    return new Promise((resolve, reject) => {
      const cb = "__kv" + Math.random().toString(36).slice(2);
      const s = document.createElement("script");
      const done = () => { delete window[cb]; s.remove(); };
      window[cb] = (data) => { resolve(data); done(); };
      s.onerror = () => { reject(new Error("jsonp")); done(); };
      setTimeout(() => { if (window[cb]) { reject(new Error("timeout")); done(); } }, 8000);
      s.src = url + "&callback=" + cb;
      document.head.appendChild(s);
    });
  }
  function fetchMissingTitles() {
    Object.keys(VIDEOS).filter((id) => !VIDEOS[id].title && !titleCache[id]).forEach((id) => {
      jsonp(`https://noembed.com/embed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}`)
        .then((d) => {
          if (!d || !d.title) return;
          titleCache[id] = d.title;
          store.set("kv-titles", titleCache);
          $$(`.is-missing img[data-yt="${id}"]`).forEach((img) => { img.closest(".grade").dataset.missing = d.title; });
          $$(`[data-title-for="${id}"]`).forEach((el) => {
            if (el.tagName === "BUTTON" || el.hasAttribute("aria-label")) el.setAttribute("aria-label", `Regarder : ${d.title}`);
            else el.textContent = d.title;
          });
        })
        .catch(() => {});
    });
  }

  /* ---------- Miniatures YouTube (meilleure qualité, puis repli) ---------- */
  const QUALITY = ["maxresdefault", "sddefault", "hqdefault"];
  const thumb = (id, eager = false) =>
    `<img src="https://i.ytimg.com/vi/${id}/${QUALITY[0]}.jpg" data-yt="${id}" data-q="0" alt="" width="1280" height="720" ${eager ? "" : 'loading="lazy" '}decoding="async">`;
  function wireThumbs(root = document) {
    $$("img[data-yt]", root).forEach((img) => {
      if (img.dataset.wired) return;
      img.dataset.wired = "1";
      const next = () => {
        const q = Number(img.dataset.q) + 1;
        if (q >= QUALITY.length) {
          // Miniature introuvable (hors ligne, ou images YouTube bloquées) : carton propre avec le titre
          const box = img.closest(".grade");
          if (box) { box.classList.add("is-missing"); box.dataset.missing = titleOf(img.dataset.yt); }
          return;
        }
        img.dataset.q = q;
        img.src = `https://i.ytimg.com/vi/${img.dataset.yt}/${QUALITY[q]}.jpg`;
      };
      img.addEventListener("error", next);
      img.addEventListener("load", () => { if (img.naturalWidth > 0 && img.naturalWidth <= 120) next(); });
      if (img.complete && img.naturalWidth > 0 && img.naturalWidth <= 120) next();
    });
  }

  /* ==========================================================================
     Rendu
     ========================================================================== */
  function projectHTML(p) {
    const first = p.videos[0];
    let media;
    if (p.cover && p.cover.youtube) {
      media = `<button class="proj__media grade grade--hover reveal-clip" type="button" data-play="${p.cover.youtube}" data-preview="${p.cover.youtube}" data-project="${p.id}" data-title-for="${p.cover.youtube}" aria-label="Regarder : ${esc(titleOf(p.cover.youtube))}">
          ${thumb(p.cover.youtube)}<span class="proj__preview"></span><span class="proj__tag">${PLAY}Regarder</span></button>`;
    } else if (p.cover && p.cover.image) {
      const img = `<img src="${esc(p.cover.image)}" alt="${esc(p.cover.alt || "")}" loading="lazy" decoding="async">`;
      const prev = p.preview ? `<span class="proj__preview"></span>` : "";
      const prevAttr = p.preview ? ` data-preview="" data-project="${p.id}"` : "";
      media = p.clip
        ? `<button class="proj__media grade grade--hover reveal-clip" type="button" data-clip="p:${p.id}"${prevAttr} aria-label="Regarder l’extrait : ${esc(p.name)}">${img}${prev}<span class="proj__tag">${PLAY}Regarder l’extrait</span></button>`
        : `<a class="proj__media grade grade--hover reveal-clip" href="#projet-${p.id}"${prevAttr} aria-label="Voir l’étude de cas ${esc(p.name)}">${img}${prev}</a>`;
    } else {
      media = `<div class="proj__media is-text" data-reveal><ul>${(p.highlights || [p.tagline]).map((h) => `<li>${fr(h)}</li>`).join("")}</ul></div>`;
    }
    return `
      <article class="proj" id="p-${p.id}" aria-labelledby="n-${p.id}">
        <p class="proj__meta" data-reveal><span>${fr(p.kind)}</span><span>${nb(p.period)}</span></p>
        <h3 class="proj__name" id="n-${p.id}" data-reveal>${esc(p.name)}</h3>
        <div class="proj__body">
          ${media}
          <div class="proj__info" data-reveal style="--d:.12s">
            <p class="proj__kind">${fr(p.client)}</p>
            <p class="proj__tagline">${fr(p.tagline)}</p>
            <p class="proj__role">${fr(p.role)}</p>
            <div class="proj__actions">
              <a class="btn btn--ghost" href="#projet-${p.id}">Voir l’étude de cas</a>
              ${first ? `<button class="tlink" type="button" data-play="${first}">${PLAY}Regarder</button>` : p.clip ? `<button class="tlink" type="button" data-clip="p:${p.id}">${PLAY}Regarder l’extrait</button>` : p.soon ? `<span class="proj__soon">${fr(p.soon)}</span>` : ""}
            </div>
          </div>
        </div>
      </article>`;
  }

  let vcardIndex = -1;
  function vcardHTML(id, showClient = true) {
    const v = VIDEOS[id] || {};
    vcardIndex = (vcardIndex + 1) % 3;
    return `<li class="vcard" data-project="${esc(v.project || "")}" data-reveal style="--d:${(vcardIndex * 0.09).toFixed(2)}s"><button type="button" data-play="${id}">
        <span class="grade grade--hover" style="display:block">${thumb(id)}</span>
        <p class="vcard__title" data-title-for="${id}">${esc(titleOf(id))}</p>
        ${showClient || v.views ? `<p class="vcard__client">${showClient ? esc(clientOf(id)) : ""}${showClient && v.views ? ", " : ""}${v.views ? `<span class="vcard__views">${fmtViews(v.views)}</span>` : ""}</p>` : ""}
      </button></li>`;
  }

  /* Vidéos lues directement sur le site (formats courts et extraits de projets) */
  const SHORT_LIST = typeof SHORTS !== "undefined" ? SHORTS : [];
  const clips = {};
  SHORT_LIST.forEach((s, i) => {
    clips[`s:${i}`] = { src: s.src, poster: s.poster, title: s.title, client: s.client || "", project: s.project, sound: !!s.sound, vertical: true };
  });
  PROJECTS.forEach((p) => {
    if (p.clip) clips[`p:${p.id}`] = { src: p.clip.src, poster: p.clip.poster || (p.cover && p.cover.image) || "", title: p.clip.title || `${p.name}, extrait`, client: p.name, project: p.id, sound: !!p.clip.sound };
  });

  function shortHTML(s, i, n = i) {
    return `<li class="short" data-reveal style="--d:${((n % 4) * 0.08).toFixed(2)}s"><button type="button" data-clip="s:${i}" aria-label="Voir en grand : ${esc(s.title)}">
        <span class="short__media grade grade--hover">
          <img src="${esc(s.poster)}" alt="" width="540" height="960" loading="lazy" decoding="async">
          <video muted loop playsinline preload="none" data-src="${esc(s.src)}" tabindex="-1" aria-hidden="true"></video>
          <span class="proj__tag">${PLAY}Voir en grand</span>
          <span class="short__progress" aria-hidden="true"><span></span></span>
        </span>
        <p class="short__title">${fr(s.title)}</p>
        ${s.client ? `<p class="short__client">${fr(s.client)}</p>` : ""}
      </button></li>`;
  }

  const waLink = () => `https://wa.me/${String(CONTACT.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent("Bonjour Kevin, j’ai vu ton portfolio et j’aimerais te parler d’un projet vidéo.")}`;
  const LINK_LABELS = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", linkedin: "LinkedIn", site: "Site web", booking: "Réserver un appel" };
  function socialsHTML(withClass = true) {
    const c = withClass ? ' class="tlink"' : "";
    const items = [`<li><a${c} href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></li>`];
    if (CONTACT.whatsapp) items.push(`<li><a${c} href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a></li>`);
    if (CONTACT.instagram) items.push(`<li><a${c} href="https://www.instagram.com/${esc(CONTACT.instagram)}" target="_blank" rel="noopener">Instagram</a></li>`);
    ["youtube", "tiktok", "linkedin", "booking"].forEach((k) => {
      if (CONTACT[k]) items.push(`<li><a${c} href="${esc(CONTACT[k])}" target="_blank" rel="noopener">${LINK_LABELS[k]}</a></li>`);
    });
    return items.join("");
  }

  function renderMarquees() {
    $$("[data-marquee]").forEach((track) => {
      const words = track.dataset.marquee.split("|");
      const items = words.map((w) => `<span class="marquee__item">${esc(w)}${MARK}</span>`).join("");
      const group = `<div class="marquee__group">${items}${items}</div>`;
      track.innerHTML = group + group;
    });
  }
  function tuneMarquees() {
    $$(".marquee__track").forEach((t) => {
      const g = t.firstElementChild;
      if (g) t.style.setProperty("--marquee-s", `${Math.max(20, g.offsetWidth / 90).toFixed(1)}s`);
    });
  }

  function renderFilters() {
    const used = PROJECTS.filter((p) => p.videos.length);
    const total = Object.keys(VIDEOS).length;
    $("#filters").innerHTML = [`<button type="button" data-filter="" aria-pressed="true">Tout<sup>${total}</sup></button>`]
      .concat(used.map((p) => `<button type="button" data-filter="${p.id}" aria-pressed="false">${esc(p.name)}<sup>${p.videos.length}</sup></button>`))
      .join("");
  }

  const initials = (name) => name.split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

  function render() {
    $("#projects-list").innerHTML = PROJECTS.map(projectHTML).join("");
    if (SHORT_LIST.length) {
      $("#shorts-row").innerHTML = SHORT_LIST.map((s, i) => shortHTML(s, i)).join("");
      $("#formats-courts").hidden = false;
    }
    $("#vgrid").innerHTML = Object.keys(VIDEOS).map((id) => vcardHTML(id)).join("");
    renderFilters();
    renderMarquees();
    $("#footer-projects").innerHTML = PROJECTS.map((p) => `<li><a href="#projet-${p.id}">${esc(p.name)}</a></li>`).join("");
    $("#contact-socials").innerHTML = socialsHTML(true);
    $("#footer-socials").innerHTML = socialsHTML(false);
    $$("[data-email]").forEach((a) => { a.href = `mailto:${CONTACT.email}`; a.textContent = CONTACT.email; });
    if (CONTACT.whatsapp) { const w = $("#cta-whatsapp"); w.href = waLink(); w.hidden = false; }
    if (CONTACT.instagram) $("#cta-instagram").href = `https://ig.me/m/${CONTACT.instagram}`;
    else $("#cta-instagram").hidden = true;
    $("#year").textContent = new Date().getFullYear();
    if (TESTIMONIALS.length) {
      $("#quotes").innerHTML = `<header class="sec-head" data-reveal><h2 class="display">Avis</h2><p class="sec-head__aside">Ce que mes clients en disent, avec leurs mots.</p></header>` + TESTIMONIALS.map((t) => `
        <figure class="quote" data-reveal>
          <blockquote><p>«&nbsp;${fr(t.quote)}&nbsp;»</p></blockquote>
          <figcaption><span class="quote__avatar" aria-hidden="true">${esc(initials(t.name))}${t.avatar ? `<img src="${esc(t.avatar)}" alt="" width="52" height="52" loading="lazy" decoding="async" onerror="this.remove()">` : ""}</span><span><strong>${esc(t.name)}</strong>${t.role ? `, ${esc(t.role)}` : ""}</span></figcaption>
        </figure>`).join("");
      $("#avis").hidden = false;
    }
    wireThumbs();
  }
  render();
  fetchMissingTitles();

  /* Titres : le texte monte depuis un cache */
  function wrapMasks(root = document) {
    $$(".sec-head .display, .h2, .proj__name, .results__title, .contact__head .display, .cs__title", root).forEach((el) => {
      if (el.dataset.masked) return;
      el.dataset.masked = "1";
      el.innerHTML = `<span class="rv-mask"><span class="rv-inner">${el.innerHTML}</span></span>`;
      if (el.hasAttribute("data-reveal")) el.classList.add("rv-host");
    });
  }
  if (!reduceMotion.matches) wrapMasks();

  /* ==========================================================================
     Apparitions
     ========================================================================== */
  const canAnimate = "IntersectionObserver" in window && !reduceMotion.matches;
  let revealSeen = false;
  // Une image masquée à 100 % n’est jamais « visible » pour le navigateur :
  // on surveille alors son conteneur, et on révèle l’image quand il arrive.
  const proxies = new Map();
  const revealIO = canAnimate
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        revealSeen = true;
        if (!e.isIntersecting) return;
        (proxies.get(e.target) || [e.target]).forEach((t) => t.classList.add("is-in"));
        revealIO.unobserve(e.target);
      }), { rootMargin: "0px 0px -8% 0px", threshold: 0.06 })
    : null;
  // Filet de sécurité : si le navigateur ne signale rien, on affiche tout
  setTimeout(() => { if (!revealSeen) $$("[data-reveal], .reveal-clip").forEach((el) => el.classList.add("is-in")); }, 2500);
  const observeReveals = (root = document) => $$("[data-reveal], .reveal-clip", root).forEach((el) => {
    if (!revealIO) { el.classList.add("is-in"); return; }
    if (el.classList.contains("reveal-clip") && el.parentElement) {
      const host = el.parentElement;
      if (!proxies.has(host)) proxies.set(host, []);
      proxies.get(host).push(el);
      revealIO.observe(host);
    } else revealIO.observe(el);
  });
  observeReveals();

  /* Chiffres qui défilent */
  if ("IntersectionObserver" in window) {
    const countIO = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, target = Number(el.dataset.count), prefix = el.dataset.prefix || "";
      const fmt = (n) => prefix + Math.round(n).toLocaleString("fr-FR").replace(/\s/g, " ");
      if (reduceMotion.matches) { el.textContent = fmt(target); return; }
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const k = clamp((t - t0) / dur);
        el.textContent = fmt(target * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: 0.5 });
    $$("[data-count]").forEach((el) => countIO.observe(el));
  }

  /* Étalonnage sur écran tactile : la couleur arrive au centre de l’écran */
  if ("IntersectionObserver" in window && !finePointer.matches) {
    const colorIO = new IntersectionObserver((entries) => entries.forEach((e) => {
      e.target.classList.toggle("is-color", e.isIntersecting);
      if (e.target.__touchPreview) e.target.__touchPreview(e.isIntersecting);
    }), { rootMargin: "-32% 0px -32% 0px" });
    const watchColor = (root = document) => $$(".grade:not(.hero__photo), .quote", root).forEach((el) => colorIO.observe(el));
    watchColor();
    window.__kvWatchColor = watchColor;
  }

  /* ==========================================================================
     Ouverture : le titre monte, puis la photo prend ses couleurs
     ========================================================================== */
  const hero = $(".hero");
  const heroPhoto = $("#hero-photo");
  let heroStarted = false;
  const startHero = () => {
    if (heroStarted) return;
    heroStarted = true;
    hero.classList.add("is-ready");
    setTimeout(() => hero.classList.add("is-settled"), 1900);
  };
  const heroImg = $("img", heroPhoto);
  if (heroImg.complete) requestAnimationFrame(() => requestAnimationFrame(startHero));
  else heroImg.addEventListener("load", startHero, { once: true });
  setTimeout(startHero, 1200); // au cas où l’image ou l’animation tarde

  /* ==========================================================================
     Texte d’approche : les mots s’allument au fil du défilement
     ========================================================================== */
  const intro = $("[data-words]");
  let words = [];
  if (intro && !reduceMotion.matches) {
    intro.innerHTML = intro.textContent.trim().split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : `<span class="w">${esc(w)}</span>`)).join("");
    intro.classList.add("is-split");
    words = $$(".w", intro);
  }
  function updateWords() {
    if (!words.length) return;
    const r = intro.getBoundingClientRect();
    const vh = window.innerHeight;
    if (r.bottom < -100 || r.top > vh + 100) return;
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3));
    const lit = Math.floor(p * (words.length + 2));
    words.forEach((w, i) => w.classList.toggle("on", i < lit));
  }

  /* ==========================================================================
     Barre du haut : claire ou noire selon la section, lien actif
     ========================================================================== */
  const nav = $("#nav");
  const navLinks = $$(".nav__links a");
  function updateNav() {
    const y = 32;
    const dark = $$("[data-dark]").some((el) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    nav.classList.toggle("is-dark", dark);
    let active = null;
    for (const a of navLinks) {
      const sec = document.querySelector(a.getAttribute("href"));
      if (!sec) continue;
      const r = sec.getBoundingClientRect();
      if (r.top <= 140 && r.bottom > 140) active = a;
    }
    navLinks.forEach((a) => (a === active ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }

  /* Méthode : la tête de lecture avance sur la timeline et allume chaque étape */
  const methodTrack = $("#method-track");
  const methodSteps = methodTrack ? $$(".step", methodTrack) : [];
  if (methodTrack && !reduceMotion.matches) methodTrack.classList.add("is-live");
  function updateMethod() {
    if (!methodTrack || reduceMotion.matches) return;
    const r = methodTrack.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    const desktop = window.innerWidth >= 900;
    // Ordinateur : on avance sur une hauteur d’écran ; téléphone : on suit les étapes
    const p = desktop ? clamp((vh * 0.82 - r.top) / (vh * 0.55)) : clamp((vh * 0.62 - r.top) / r.height);
    methodTrack.style.setProperty("--p", p.toFixed(4));
    methodSteps.forEach((s, i) => {
      const at = desktop ? i / methodSteps.length + 0.02 : (s.offsetTop) / r.height;
      s.classList.toggle("is-on", p >= at);
    });
  }

  const openers = $$("[data-open]");
  let lastY = window.scrollY;
  function updateMotion() {
    if (reduceMotion.matches) return;
    const vh = window.innerHeight, y = window.scrollY;
    // Le noir s’ouvre jusqu’aux bords
    const maxInset = Math.min(window.innerWidth * 0.06, 72);
    openers.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * 0.75));
      el.style.setProperty("--open", `${((1 - p * p * (3 - 2 * p)) * maxInset).toFixed(1)}px`);
    });
    // Parallaxe de la photo d’ouverture
    if (y < vh * 1.2) {
      hero.style.setProperty("--hero-y", `${(y * 0.12).toFixed(1)}px`);
      hero.style.setProperty("--hero-s", (1 + y / vh * 0.06).toFixed(4));
    }
    // Barre du haut : cachée en descendant, visible en remontant
    const menuOpen = document.body.classList.contains("is-locked");
    if (!menuOpen) {
      if (y > 320 && y > lastY + 6) nav.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 320) nav.classList.remove("is-hidden");
    }
    lastY = y;
  }

  let ticking = false, scrollEnd = 0;
  function onScroll() {
    // Pendant le défilement, les effets de survol se mettent en pause (pas de clignotement)
    document.body.classList.add("is-scrolling");
    clearTimeout(scrollEnd);
    scrollEnd = setTimeout(() => document.body.classList.remove("is-scrolling"), 180);
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateWords(); updateNav(); updateMotion(); updateMethod(); ticking = false; });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { onScroll(); tuneMarquees(); });
  onScroll();
  tuneMarquees();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tuneMarquees);

  /* ==========================================================================
     Extraits au survol des projets (ordinateur)
     ========================================================================== */
  function attachPreview(media) {
    let timer = 0, leaveTimer = 0;
    const box = $(".proj__preview", media);
    const id = media.dataset.preview;
    const project = byId[media.dataset.project] || {};
    const start = (VIDEOS[id] && VIDEOS[id].start) || 30;
    media.addEventListener("pointerenter", () => {
      if (!finePointer.matches || reduceMotion.matches) return;
      clearTimeout(leaveTimer);
      media.classList.add("is-color");
      timer = setTimeout(() => {
        if (box.firstChild) { box.classList.add("is-on"); return; }
        if (project.preview) {
          box.innerHTML = `<video src="${esc(project.preview)}" muted loop playsinline autoplay></video>`;
          $("video", box).addEventListener("playing", () => box.classList.add("is-on"), { once: true });
        } else {
          box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&loop=1&playlist=${id}&modestbranding=1&playsinline=1&rel=0&start=${start}" title="" tabindex="-1" allow="autoplay; encrypted-media"></iframe>`;
          $("iframe", box).addEventListener("load", () => setTimeout(() => { if (media.matches(":hover")) box.classList.add("is-on"); }, 900), { once: true });
        }
      }, 350);
    });
    media.addEventListener("pointerleave", () => {
      clearTimeout(timer);
      box.classList.remove("is-on");
      media.classList.remove("is-color");
      leaveTimer = setTimeout(() => { box.innerHTML = ""; }, 600);
    });
  }
  $$(".proj__media[data-preview]").forEach(attachPreview);

  // Sur téléphone, un extrait .mp4 se lance quand le projet arrive au centre de l’écran
  $$(".proj__media[data-preview]").forEach((media) => {
    const project = byId[media.dataset.project] || {};
    if (!project.preview) return;
    const box = $(".proj__preview", media);
    media.__touchPreview = (on) => {
      if (finePointer.matches || reduceMotion.matches) return;
      const saveData = navigator.connection && navigator.connection.saveData;
      if (saveData) return;
      if (on) {
        if (!box.firstChild) {
          box.innerHTML = `<video src="${esc(project.preview)}" muted loop playsinline autoplay preload="auto"></video>`;
          $("video", box).addEventListener("playing", () => box.classList.add("is-on"), { once: true });
        } else { const v = $("video", box); if (v) v.play().catch(() => {}); box.classList.add("is-on"); }
      } else {
        box.classList.remove("is-on");
        const v = $("video", box); if (v) v.pause();
      }
    };
  });

  /* ==========================================================================
     Formats courts : lecture muette quand le reel est à l’écran, pause sinon
     ========================================================================== */
  const shortsVisible = new Set();
  let spotCard = null; // reel survolé : lui seul joue, les autres se figent
  const loadShort = (v) => {
    if (v.getAttribute("src")) return;
    v.addEventListener("playing", () => v.classList.add("is-on"), { once: true });
    v.src = v.dataset.src;
  };
  const playShort = (v) => {
    if (v.closest("[data-held]")) return;
    if (spotCard && spotCard.isConnected && v.closest(".short") !== spotCard) return;
    loadShort(v);
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };
  const shortsIO = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) { shortsVisible.add(v); playShort(v); }
        else { shortsVisible.delete(v); v.pause(); }
      }), { threshold: 0.6 })
    : null;
  function wireShorts(root = document) {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!shortsIO || reduceMotion.matches || saveData) return;
    $$(".short video", root).forEach((v) => shortsIO.observe(v));
  }
  wireShorts();

  /* Survol (ordinateur) : le reel visé passe devant, les autres reculent et se figent.
     Une fine barre de lecture apparaît sous le reel survolé. */
  let spotRaf = 0;
  function spotProgress() {
    cancelAnimationFrame(spotRaf);
    if (!spotCard) return;
    const v = $("video", spotCard), bar = $(".short__progress span", spotCard);
    if (v && bar && v.duration) bar.style.transform = `scaleX(${(v.currentTime / v.duration).toFixed(4)})`;
    spotRaf = requestAnimationFrame(spotProgress);
  }
  function spotlight(container) {
    if (!container || container.dataset.spotWired) return;
    container.dataset.spotWired = "1";
    container.addEventListener("pointerover", (e) => {
      if (!finePointer.matches || e.pointerType !== "mouse") return;
      const card = e.target.closest(".short");
      if (!card || card === spotCard || !container.contains(card)) return;
      spotCard = card;
      if (!reduceMotion.matches) {
        $$(".short video", container).forEach((v) => {
          if (v.closest(".short") === card) playShort(v);
          else v.pause();
        });
      }
      spotProgress();
    });
    container.addEventListener("pointerleave", () => {
      if (!spotCard) return;
      spotCard = null;
      cancelAnimationFrame(spotRaf);
      $$(".short video", container).forEach((v) => { if (shortsVisible.has(v)) playShort(v); });
    });
  }
  spotlight($("#shorts-row"));

  // Mise en pause des vidéos de l’arrière-plan quand un lecteur ou une étude de cas s’ouvre
  const held = {};
  const hold = (key, root) => {
    root.setAttribute("data-held", "");
    held[key] = { root, list: $$("video", root).filter((v) => !v.paused) };
    held[key].list.forEach((v) => v.pause());
  };
  const release = (key) => {
    const h = held[key];
    if (!h) return;
    h.root.removeAttribute("data-held");
    delete held[key];
    h.list.forEach((v) => {
      if (!document.contains(v)) return;
      // Encore derrière une autre couche (ex. l’étude de cas) : on la lui confie
      const other = Object.values(held).find((o) => o.root.contains(v));
      if (other) { if (!other.list.includes(v)) other.list.push(v); return; }
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    });
  };

  // Rangée : flèches et barre de progression façon timeline
  const shortsRow = $("#shorts-row");
  const shortsBar = $("#shorts-bar");
  function updateShortsBar() {
    if (!shortsRow || !shortsBar) return;
    const max = shortsRow.scrollWidth - shortsRow.clientWidth;
    const w = shortsRow.scrollWidth ? shortsRow.clientWidth / shortsRow.scrollWidth : 1;
    const p = max > 0 ? shortsRow.scrollLeft / max : 0;
    shortsBar.style.width = `${(w * 100).toFixed(2)}%`;
    shortsBar.style.left = `${(p * (1 - w) * 100).toFixed(2)}%`;
    const foot = shortsRow.nextElementSibling;
    if (foot) foot.classList.toggle("is-static", max <= 2);
    $$("[data-shorts]").forEach((b) => { b.disabled = b.dataset.shorts === "-1" ? p <= 0.005 : p >= 0.995 || max <= 2; });
  }
  if (shortsRow) {
    shortsRow.addEventListener("scroll", () => requestAnimationFrame(updateShortsBar), { passive: true });
    window.addEventListener("resize", updateShortsBar);
    updateShortsBar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateShortsBar);
  }

  /* ==========================================================================
     Showreel (si SHOWREEL est rempli dans data.js)
     ========================================================================== */
  if (typeof SHOWREEL === "string" && SHOWREEL) {
    const sec = $("#showreel"), vid = $(".reel__video", sec), snd = $(".reel__sound", sec);
    vid.src = SHOWREEL;
    sec.hidden = false;
    const play = () => { const p = vid.play(); if (p && p.catch) p.catch(() => {}); };
    if ("IntersectionObserver" in window && !reduceMotion.matches) {
      new IntersectionObserver(([e]) => (e.isIntersecting ? play() : vid.pause()), { threshold: 0.3 }).observe(sec);
    } else vid.controls = true;
    snd.addEventListener("click", () => { vid.muted = !vid.muted; snd.textContent = vid.muted ? "Activer le son" : "Couper le son"; if (!vid.muted) play(); });
  }

  /* ==========================================================================
     Avant / après
     ========================================================================== */
  const baStage = $("#ba-stage");
  if (baStage && typeof BEFORE_AFTER !== "undefined" && BEFORE_AFTER.length) {
    const before = $("#ba-before"), after = $("#ba-after"), range = $("#ba-range"), caption = $("#ba-caption");
    let current = -1, dragging = false, home = 50;
    const setPos = (p) => { p = Math.max(0, Math.min(100, p)); baStage.style.setProperty("--pos", p + "%"); range.value = Math.round(p); };
    const show = (i) => {
      if (i === current) return;
      const item = BEFORE_AFTER[i];
      const apply = () => {
        before.src = item.before; after.src = item.after;
        before.alt = `Rush brut : ${item.label}`; after.alt = `Image finale : ${item.label}`;
        caption.textContent = item.caption || "";
        baStage.classList.remove("is-switching");
      };
      $$("#ba-tabs button").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
      home = item.start || 50;
      if (current === -1 || reduceMotion.matches) { apply(); setPos(home); }
      else { baStage.classList.add("is-switching"); setTimeout(() => { apply(); setPos(home); }, 300); }
      current = i;
      // précharge l’exemple suivant
      const next = BEFORE_AFTER[(i + 1) % BEFORE_AFTER.length];
      [next.before, next.after].forEach((src) => { const im = new Image(); im.src = src; });
    };
    $("#ba-tabs").innerHTML = BEFORE_AFTER.map((b, i) => `<button type="button" data-ba="${i}" aria-pressed="false">${esc(b.label)}</button>`).join("");
    $("#ba-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-ba]"); if (b) show(Number(b.dataset.ba)); });
    if (BEFORE_AFTER.length < 2) $("#ba-tabs").hidden = true;
    show(0);

    const posFrom = (e) => { const r = baStage.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    baStage.addEventListener("pointerdown", (e) => { dragging = true; baStage.setPointerCapture(e.pointerId); setPos(posFrom(e)); });
    baStage.addEventListener("pointermove", (e) => { if (dragging) setPos(posFrom(e)); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => baStage.addEventListener(ev, () => { dragging = false; }));
    range.addEventListener("input", () => setPos(Number(range.value)));

    // Petit mouvement d’invitation la première fois que l’image apparaît
    if ("IntersectionObserver" in window && !reduceMotion.matches) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(), dur = 1500;
        const step = (t) => {
          if (dragging) return;
          const k = Math.min(1, (t - t0) / dur);
          const eased = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          setPos(home + Math.sin(eased * Math.PI * 2) * 18 * (1 - eased * .4));
          if (k < 1) requestAnimationFrame(step); else setPos(home);
        };
        setTimeout(() => requestAnimationFrame(step), 400);
      }, { threshold: 0.5 });
      io.observe(baStage);
    }
  }

  /* ==========================================================================
     Bouton contact flottant (téléphone)
     ========================================================================== */
  const fab = $("#fab");
  const contactSec = $("#contact");
  function updateFab() {
    const past = window.scrollY > window.innerHeight * 0.9;
    const r = contactSec.getBoundingClientRect();
    const nearContact = r.top < window.innerHeight * 1.1;
    const on = past && !nearContact && !document.body.classList.contains("is-locked");
    fab.classList.toggle("is-on", on);
    fab.setAttribute("aria-hidden", on ? "false" : "true");
    fab.tabIndex = on ? 0 : -1;
  }
  window.addEventListener("scroll", () => requestAnimationFrame(updateFab), { passive: true });
  updateFab();

  /* ==========================================================================
     Filtres de la galerie
     ========================================================================== */
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    const f = b.dataset.filter;
    $$("#filters [data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$("#vgrid .vcard").forEach((card, i) => {
      const show = !f || card.dataset.project === f;
      card.classList.toggle("is-out", !show);
      card.classList.remove("is-enter");
      if (show && !reduceMotion.matches) { void card.offsetWidth; card.style.animationDelay = `${Math.min(i, 8) * 0.03}s`; card.classList.add("is-enter"); }
    });
  });

  /* ==========================================================================
     Menu mobile
     ========================================================================== */
  const toggle = $(".nav__toggle");
  const menu = $("#menu");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    document.body.classList.toggle("is-locked", open);
    nav.classList.toggle("is-menu", open);
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); }
    else { menu.classList.remove("is-open"); menu.hidden = true; }
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  matchMedia("(min-width: 900px)").addEventListener("change", () => setMenu(false));

  /* ==========================================================================
     Lecteur vidéo
     ========================================================================== */
  const vmodal = $("#vmodal");
  const vframe = $("#vmodal-frame");
  const sheet = $("#sheet");
  let vReturn = null, vSource = null;
  const flip = (el, fromRect, toRect, dur, done) => {
    el.style.transition = "none";
    el.style.transform = `translate(${fromRect.left - toRect.left}px, ${fromRect.top - toRect.top}px) scale(${fromRect.width / toRect.width}, ${fromRect.height / toRect.height})`;
    el.getBoundingClientRect();
    el.style.transition = `transform ${dur}s cubic-bezier(.77, 0, .18, 1)`;
    el.style.transform = "none";
    if (done) setTimeout(done, dur * 1000);
  };
  const vlink = $("#vmodal-link");
  function openPlayer({ source, html, title, client, link, vertical }) {
    if (!vmodal.hidden) return;
    vReturn = document.activeElement;
    vSource = source ? (source.tagName === "IMG" ? source : $("img", source)) : null;
    const poster = vSource && vSource.naturalWidth > 120 ? vSource.currentSrc : "";
    vframe.style.background = poster ? `#111 center / cover no-repeat url("${poster}")` : "#111";
    hold("modal", document.body);
    vmodal.classList.toggle("is-vertical", !!vertical);
    vframe.innerHTML = html;
    $("#vmodal-title").textContent = title;
    $("#vmodal-client").textContent = client || "";
    if (link) {
      vlink.href = link.href;
      vlink.textContent = link.label;
      if (link.external) { vlink.target = "_blank"; vlink.rel = "noopener"; } else { vlink.removeAttribute("target"); vlink.removeAttribute("rel"); }
      vlink.hidden = false;
    } else vlink.hidden = true;
    vmodal.hidden = false;
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => {
      vmodal.classList.add("is-open");
      if (vSource && !reduceMotion.matches) {
        const sr = vSource.getBoundingClientRect();
        if (sr.width > 0 && sr.bottom > 0 && sr.top < window.innerHeight) flip(vframe, sr, vframe.getBoundingClientRect(), 0.75);
      }
      $("#vmodal-close").focus();
    });
  }
  function openVideo(id, source) {
    openPlayer({
      source,
      html: `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${esc(titleOf(id))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`,
      title: titleOf(id),
      client: [clientOf(id), fmtViews((VIDEOS[id] || {}).views)].filter(Boolean).join(", "),
      link: { href: `https://www.youtube.com/watch?v=${id}`, label: "Ouvrir sur YouTube", external: true },
    });
  }
  // Lien vers l’étude de cas, sauf si on la regarde déjà
  const projectLink = (c) => { const p = byId[c.project]; return p && sheet.hidden ? { href: `#projet-${p.id}`, label: "Voir le projet" } : null; };
  function openClip(key, source) {
    const c = clips[key];
    if (!c) return;
    if (c.vertical) { openReel(key, source); return; }
    openPlayer({
      source,
      html: `<video src="${esc(c.src)}"${c.poster ? ` poster="${esc(c.poster)}"` : ""} controls autoplay loop playsinline${c.sound ? "" : " muted"}></video>`,
      title: c.title,
      client: c.client,
      link: projectLink(c),
    });
  }

  /* ---------- Reels : lecteur vertical façon Instagram ----------
     Glisser vers le haut ou le bas (téléphone), flèches du clavier, molette ou boutons (ordinateur).
     Toucher la vidéo la met en pause. */
  const reelNav = $(".vmodal__reelnav", vmodal);
  const reelCount = $("#vmodal-count");
  let reel = null, reelRaf = 0, reelSoundOff = false;
  const PLAY_BIG = '<svg viewBox="0 0 9 11" aria-hidden="true"><path d="M0 0l9 5.5L0 11z"/></svg>';
  const curSlide = () => $(".reel-slide.is-current", vframe);
  const curVideo = () => { const s = curSlide(); return s ? $("video", s) : null; };

  function openReel(key, source) {
    // On navigue parmi les reels du même endroit : la rangée, ou la grille d’une étude de cas
    const scope = source && source.closest("[data-spot]");
    const buttons = scope ? $$('[data-clip^="s:"]', scope) : [];
    const keys = buttons.length ? buttons.map((b) => b.dataset.clip) : Object.keys(clips).filter((k) => k.startsWith("s:"));
    reel = { keys, buttons, scope, i: Math.max(0, keys.indexOf(key)), busy: false };
    const c = clips[keys[reel.i]];
    openPlayer({
      source,
      html: `<div class="reel-ui"><span class="reel-progress" aria-hidden="true"><span></span></span><span class="reel-paused" aria-hidden="true">${PLAY_BIG}</span><button class="reel-sound" type="button" hidden></button></div>`,
      title: c.title, client: c.client, link: projectLink(c), vertical: true,
    });
    vmodal.classList.add("is-reel");
    reelNav.hidden = false;
    mountSlide(reel.i, 0);
    updateReel();
    reelTick();
    // Petite indication la première fois, sur écran tactile
    if (!finePointer.matches && !store.get("kv-reel-hint")) { vmodal.classList.add("show-hint"); store.set("kv-reel-hint", 1); }
  }

  function mountSlide(i, dir) {
    const c = clips[reel.keys[i]];
    const old = curSlide();
    const slide = document.createElement("div");
    slide.className = "reel-slide";
    slide.innerHTML = `<video src="${esc(c.src)}"${c.poster ? ` poster="${esc(c.poster)}"` : ""} playsinline loop preload="auto"></video>`;
    vframe.insertBefore(slide, $(".reel-ui", vframe));
    if (old) {
      const ov = $("video", old); if (ov) ov.pause();
      old.classList.remove("is-current");
      if (dir && !reduceMotion.matches) {
        slide.style.transform = `translateY(${dir * 100}%)`;
        slide.getBoundingClientRect();
        slide.classList.add("is-moving"); old.classList.add("is-moving");
        slide.style.transform = "translateY(0)";
        old.style.transform = `translateY(${-dir * 100}%)`;
        setTimeout(() => old.remove(), 650);
      } else old.remove();
    }
    slide.classList.add("is-current");
    playReel($("video", slide), c);
    // Précharge l’image du reel suivant
    const nx = clips[reel.keys[i + 1]];
    if (nx && nx.poster) { const im = new Image(); im.src = nx.poster; }
  }

  function playReel(v, c) {
    v.muted = !c.sound || reelSoundOff;
    vframe.classList.remove("is-paused");
    const p = v.play();
    if (p && p.catch) p.catch(() => {
      // Son refusé par le navigateur : on relance en muet, le bouton permet de l’activer
      if (!v.muted) { v.muted = true; v.play().catch(() => {}); updateSound(); }
    });
    updateSound();
  }

  function updateSound() {
    const b = $(".reel-sound", vframe), v = curVideo();
    if (!b || !v || !reel) return;
    const c = clips[reel.keys[reel.i]];
    b.hidden = !c.sound;
    b.textContent = v.muted ? "Activer le son" : "Couper le son";
  }

  function updateReel() {
    const n = reel.keys.length, c = clips[reel.keys[reel.i]];
    $("#vmodal-title").textContent = c.title;
    $("#vmodal-client").textContent = c.client || "";
    const link = projectLink(c);
    if (link) { vlink.href = link.href; vlink.textContent = link.label; vlink.removeAttribute("target"); vlink.removeAttribute("rel"); vlink.hidden = false; }
    else vlink.hidden = true;
    reelCount.textContent = `${reel.i + 1} / ${n}`;
    reelCount.hidden = n < 2;
    reelNav.hidden = n < 2;
    $$("[data-reel]", reelNav).forEach((b) => { b.disabled = b.dataset.reel === "-1" ? reel.i === 0 : reel.i === n - 1; });
    // À la fermeture, le lecteur revient sur la vignette du reel affiché
    const btn = reel.buttons[reel.i];
    vSource = btn ? $("img", btn) : null;
    if (c.poster) vframe.style.background = `#111 center / cover no-repeat url("${c.poster}")`;
  }

  function reelGo(dir) {
    if (!reel || reel.busy) return;
    const n = reel.i + dir;
    if (n < 0 || n >= reel.keys.length) { snapBack(true, dir); return; }
    reel.busy = true;
    setTimeout(() => { if (reel) reel.busy = false; }, 480);
    vmodal.classList.remove("show-hint");
    reel.i = n;
    mountSlide(n, dir);
    updateReel();
  }

  function snapBack(bounce = false, dir = 0) {
    const s = curSlide();
    if (!s) return;
    s.classList.add("is-moving");
    s.style.transform = "translateY(0)";
    if (bounce && !reduceMotion.matches && s.animate) {
      s.animate([{ transform: "translateY(0)" }, { transform: `translateY(${-dir * 5}%)` }, { transform: "translateY(0)" }], { duration: 420, easing: "cubic-bezier(.2, .75, .25, 1)" });
    }
  }

  function togglePlay() {
    const v = curVideo();
    if (!v) return;
    if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
    vframe.classList.toggle("is-paused", v.paused);
  }

  function reelTick() {
    cancelAnimationFrame(reelRaf);
    if (!reel) return;
    const v = curVideo(), bar = $(".reel-progress span", vframe);
    if (v && bar && v.duration) bar.style.transform = `scaleX(${(v.currentTime / v.duration).toFixed(4)})`;
    reelRaf = requestAnimationFrame(reelTick);
  }

  // Glisser (doigt ou souris)
  let drag = null;
  vframe.addEventListener("pointerdown", (e) => {
    if (!reel || e.button > 0 || e.target.closest("button")) return;
    drag = { y: e.clientY, t: performance.now(), moved: false };
    try { vframe.setPointerCapture(e.pointerId); } catch { /* rien */ }
  });
  vframe.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (Math.abs(dy) > 8) drag.moved = true;
    if (!drag.moved || reduceMotion.matches) return;
    const s = curSlide();
    if (s) { s.classList.remove("is-moving"); s.style.transform = `translateY(${(dy * 0.6).toFixed(1)}px)`; }
  });
  vframe.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    const dy = e.clientY - d.y, speed = Math.abs(dy) / Math.max(1, performance.now() - d.t);
    if (!d.moved) { togglePlay(); return; }
    if (Math.abs(dy) > 70 || (speed > 0.45 && Math.abs(dy) > 24)) reelGo(dy < 0 ? 1 : -1);
    else snapBack();
  });
  vframe.addEventListener("pointercancel", () => { if (drag) { drag = null; snapBack(); } });

  // Molette / pavé tactile : un reel par geste
  let wheelSum = 0, wheelLock = false, wheelEnd = 0;
  vmodal.addEventListener("wheel", (e) => {
    if (!reel) return;
    e.preventDefault();
    clearTimeout(wheelEnd);
    wheelEnd = setTimeout(() => { wheelLock = false; wheelSum = 0; }, 260);
    if (wheelLock) return;
    wheelSum += e.deltaY;
    if (Math.abs(wheelSum) > 50) { wheelLock = true; reelGo(wheelSum > 0 ? 1 : -1); }
  }, { passive: false });

  reelNav.addEventListener("click", (e) => { const b = e.target.closest("[data-reel]"); if (b) reelGo(Number(b.dataset.reel)); });
  vframe.addEventListener("click", (e) => {
    const b = e.target.closest(".reel-sound");
    if (!b) return;
    const v = curVideo(); if (!v) return;
    v.muted = !v.muted; reelSoundOff = v.muted;
    if (!v.muted) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    updateSound();
  });

  function closeVideo() {
    if (vmodal.hidden || vmodal.dataset.closing) return;
    if (reel) {
      // Fait défiler la rangée jusqu’au reel affiché, pour y revenir en douceur
      const btn = reel.buttons[reel.i], row = reel.scope;
      if (btn && row && row.scrollWidth > row.clientWidth) {
        const card = btn.closest(".short"), rr = row.getBoundingClientRect(), cr = card.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
        if (cr.left < rr.left + pad - 2 || cr.right > rr.right - 2) row.scrollLeft += cr.left - rr.left - pad;
      }
      cancelAnimationFrame(reelRaf);
      reel = null;
      drag = null;
    }
    vframe.innerHTML = "";
    vframe.classList.remove("is-paused");
    const finish = () => {
      vmodal.classList.remove("is-open");
      setTimeout(() => {
        vmodal.hidden = true;
        delete vmodal.dataset.closing;
        vframe.style.transition = ""; vframe.style.transform = "";
        vmodal.classList.remove("is-vertical", "is-reel", "show-hint");
        reelNav.hidden = true;
        reelCount.hidden = true;
        if (sheet.hidden) document.body.classList.remove("is-locked");
        if (vReturn && document.contains(vReturn)) vReturn.focus({ preventScroll: true });
        release("modal");
      }, reduceMotion.matches ? 0 : 350);
    };
    const sr = vSource && vSource.getBoundingClientRect();
    if (!reduceMotion.matches && sr && sr.width > 0 && sr.bottom > 0 && sr.top < window.innerHeight) {
      vmodal.dataset.closing = "1";
      const fr = vframe.getBoundingClientRect();
      vframe.style.transition = "transform .6s cubic-bezier(.77, 0, .18, 1)";
      vframe.style.transform = `translate(${sr.left - fr.left}px, ${sr.top - fr.top}px) scale(${sr.width / fr.width}, ${sr.height / fr.height})`;
      setTimeout(finish, 380);
    } else finish();
  }
  $("#vmodal-close").addEventListener("click", closeVideo);
  vmodal.addEventListener("click", (e) => { if (e.target === vmodal) closeVideo(); });

  /* ==========================================================================
     Panneau : études de cas (#projet-nom) et mentions légales (#mentions-legales)
     ========================================================================== */
  const sheetBody = $("#sheet-body");
  const baseTitle = document.title;
  let sheetReturn = null, openedFromPage = false, sheetTimer = 0;

  function caseHTML(p) {
    const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
    let cover = "";
    if (p.clip) cover = `<figure class="cs__cover cs__clip"><video src="${esc(p.clip.src)}"${p.clip.poster ? ` poster="${esc(p.clip.poster)}"` : ""} controls loop playsinline preload="metadata"${p.clip.sound ? "" : " muted"} aria-label="${esc(p.clip.title || p.name)}"></video>${p.clip.title ? `<figcaption>${fr(p.clip.title)}</figcaption>` : ""}</figure>`;
    else if (p.cover && p.cover.youtube) cover = `<button class="cs__cover grade" type="button" data-play="${p.cover.youtube}" aria-label="Regarder la vidéo">${thumb(p.cover.youtube, true)}</button>`;
    else if (p.cover && p.cover.image) cover = `<figure class="cs__cover grade is-image"><img src="${esc(p.cover.image)}" alt="${esc(p.cover.alt || "")}"></figure>`;
    const block = (title, paras, aside) => {
      const list = (paras || []).filter(Boolean);
      if (!list.length && !aside) return "";
      return `<section class="cs__block"><h2>${title}</h2><div>${list.map((t) => `<p>${fr(t)}</p>`).join("")}${aside ? `<p class="cs__aside">${fr(aside)}</p>` : ""}</div></section>`;
    };
    // La note ne concerne que les chiffres d’audience (« abonnés observés… »)
    const observed = (p.stats || []).some((s) => /observ/i.test(s.label));
    const stats = p.stats && p.stats.length ? `
      <section class="cs__stats" aria-label="${observed ? "Résultats observés" : "Le projet en chiffres"}">
        ${p.stats.map((s) => `<div><p class="cs__stat-num">${nb(s.value)}</p><p class="cs__stat-label">${fr(s.label)}</p></div>`).join("")}
        ${observed ? `<p class="cs__note">Résultats observés pendant la période de collaboration. Ils dépendent aussi du sujet, de la fréquence de publication, de l’audience initiale et de la stratégie du créateur.</p>` : ""}
      </section>` : "";
    const shorts = SHORT_LIST.map((s, i) => [s, i]).filter(([s]) => s.project === p.id);
    const links = Object.entries(p.links || {}).map(([k, url]) => `<a class="tlink" href="${esc(url)}" target="_blank" rel="noopener">${LINK_LABELS[k] || esc(k)}</a>`).join("");
    const facts = [[p.clientLabel || "Client", p.client], ["Période", p.period], ["Mon rôle", p.role]].filter(([, v]) => v);
    const quote = TESTIMONIALS.find((t) => t.project === p.id);
    return `
      <div class="wrap">
        <header class="cs__head">
          <p class="cs__kind">${fr(p.kind)}</p>
          <h1 class="cs__title" id="sheet-title">${esc(p.name)}</h1>
          <p class="cs__sub">${fr(p.headline)}</p>
        </header>
        ${cover}
        <dl class="cs__facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${k === "Période" ? nb(v) : fr(v)}</dd></div>`).join("")}</dl>
        ${block("Contexte", p.context)}
        ${block("Objectif", [p.goal])}
        ${block("Approche", [p.approach], p.roleNote)}
        ${stats}
        ${quote ? `<figure class="cs__quote"><blockquote><p>« ${fr(quote.quote)} »</p></blockquote><figcaption><strong>${esc(quote.name)}</strong>${quote.role ? `, ${esc(quote.role)}` : ""}</figcaption></figure>` : ""}
        ${p.videos.length || p.note || links ? `<section class="cs__videos">
          <h2>${p.videos.length > 1 ? "Vidéos du projet" : "Vidéo du projet"}</h2>
          ${p.videos.length ? `<ul class="cs__grid">${p.videos.map((id) => vcardHTML(id, false)).join("")}</ul>` : ""}
          ${p.note ? `<p class="cs__text">${fr(p.note)}</p>` : ""}
          ${links ? `<div class="cs__links">${links}</div>` : ""}
        </section>` : ""}
        ${shorts.length ? `<section class="cs__shorts">
          <h2>Formats courts</h2>
          <ul class="cs__shorts-grid" data-spot>${shorts.map(([s, i], n) => shortHTML(s, i, n)).join("")}</ul>
        </section>` : ""}
        <footer class="cs__next">
          <p>Projet suivant</p>
          <button type="button" data-next="${next.id}">${esc(next.name)}</button>
        </footer>
      </div>`;
  }

  function legalHTML() {
    const L = LEGAL;
    const mail = `<a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a>`;
    return `
      <div class="wrap legal">
        <h1 id="sheet-title">Mentions légales</h1>
        <section><h2>Éditeur du site</h2><div>
          <p>${esc(L.name)}, ${fr(L.status)}, ${esc(L.city)}.${L.siret ? ` SIRET ${esc(L.siret)}.` : ""}</p>
          <p>Contact&nbsp;: ${mail}. Directeur de la publication&nbsp;: ${esc(L.name)}.</p>
        </div></section>
        <section><h2>Hébergement</h2><div><p>${fr(L.host)}.</p></div></section>
        <section><h2>Données personnelles</h2><div>
          <p>Les informations envoyées par le formulaire de contact servent uniquement à répondre à votre demande et à établir un devis. Elles transitent par le service FormSubmit, qui les transmet par email, puis sont conservées le temps nécessaire au projet. Elles ne sont ni vendues ni partagées.</p>
          <p>Le site n’utilise aucun cookie de mesure d’audience ni de publicité. Les vidéos YouTube se chargent en mode confidentialité renforcée, au clic ou au survol d’un projet. Les miniatures et les titres des vidéos proviennent de YouTube.</p>
          <p>Vous pouvez demander l’accès, la rectification ou la suppression de vos données en écrivant à ${mail}, et adresser une réclamation à la CNIL (cnil.fr).</p>
        </div></section>
        <section><h2>Propriété intellectuelle</h2><div>
          <p>Les vidéos et images présentées restent la propriété de leurs auteurs et des clients concernés. Toute reproduction sans autorisation est interdite.</p>
        </div></section>
      </div>`;
  }

  function showSheet(html, title, docTitle) {
    clearTimeout(sheetTimer);
    sheetBody.innerHTML = html;
    $("#sheet-bar-title").textContent = title;
    document.title = docTitle;
    wireThumbs(sheetBody);
    observeReveals(sheetBody);
    if (window.__kvWatchColor) window.__kvWatchColor(sheetBody);
    $$(".vcard .grade", sheetBody).forEach((g) => g.classList.add("grade--hover"));
    wireShorts(sheetBody);
    spotlight($(".cs__shorts-grid", sheetBody));
    const clipVid = $(".cs__clip video", sheetBody);
    if (clipVid && clipVid.muted && !reduceMotion.matches) setTimeout(() => { const pr = clipVid.play(); if (pr && pr.catch) pr.catch(() => {}); }, 700);
    sheet.scrollTop = 0;
    if (!reduceMotion.matches) {
      wrapMasks(sheetBody);
      const head = $(".cs__head", sheetBody);
      if (head) setTimeout(() => head.classList.add("is-in"), 420);
    }
    if (sheet.hidden) {
      sheetReturn = document.activeElement;
      sheet.hidden = false;
      document.body.classList.add("is-locked");
      hold("sheet", $("main"));
    }
    document.body.classList.add("is-sheet");
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add("is-open")));
    setTimeout(() => $("#sheet-close").focus({ preventScroll: true }), 60);
  }
  function hideSheet() {
    if (sheet.hidden || !sheet.classList.contains("is-open")) return;
    sheet.classList.remove("is-open");
    document.body.classList.remove("is-sheet");
    document.title = baseTitle;
    const done = () => {
      sheet.hidden = true;
      sheetBody.innerHTML = "";
      if (spotCard && !spotCard.isConnected) spotCard = null;
      document.body.classList.remove("is-locked");
      if (sheetReturn && document.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
      release("sheet");
      onScroll();
    };
    if (reduceMotion.matches) done(); else sheetTimer = setTimeout(done, 850);
  }
  function syncFromHash() {
    const h = location.hash;
    const m = h.match(/^#projet-(.+)$/);
    if (m && byId[m[1]]) { const p = byId[m[1]]; showSheet(caseHTML(p), p.name, `${p.name}, étude de cas Kevisual`); }
    else if (h === "#mentions-legales") showSheet(legalHTML(), "Mentions légales", "Mentions légales, Kevisual");
    else hideSheet();
  }
  function closeSheet() {
    if (openedFromPage) { openedFromPage = false; history.back(); }
    else { history.replaceState(null, "", location.pathname + location.search); hideSheet(); }
  }
  $("#sheet-close").addEventListener("click", closeSheet);
  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", () => { openedFromPage = false; syncFromHash(); });

  /* ---------- Clics ---------- */
  document.addEventListener("click", (e) => {
    const play = e.target.closest("[data-play]");
    if (play) { e.preventDefault(); openVideo(play.dataset.play, play); return; }
    const clip = e.target.closest("[data-clip]");
    if (clip) { e.preventDefault(); openClip(clip.dataset.clip, clip); return; }
    const arrow = e.target.closest("[data-shorts]");
    if (arrow && shortsRow) {
      const card = $(".short", shortsRow);
      const step = card ? card.getBoundingClientRect().width + (parseFloat(getComputedStyle(shortsRow).columnGap) || 0) : 300;
      const n = Math.max(1, Math.floor((shortsRow.clientWidth * 0.85) / step));
      shortsRow.scrollBy({ left: Number(arrow.dataset.shorts) * n * step, behavior: reduceMotion.matches ? "auto" : "smooth" });
      return;
    }
    const next = e.target.closest("[data-next]");
    if (next) { history.replaceState(null, "", `#projet-${next.dataset.next}`); syncFromHash(); return; }
    const link = e.target.closest('a[href^="#projet-"], a[href="#mentions-legales"]');
    if (link) {
      e.preventDefault();
      // Depuis le lecteur : on le ferme sans revenir sur la vignette, puis on ouvre le projet
      if (!vmodal.hidden) { vSource = null; vReturn = null; closeVideo(); }
      if (sheet.hidden || !sheet.classList.contains("is-open")) { openedFromPage = true; history.pushState(null, "", link.getAttribute("href")); }
      else history.replaceState(null, "", link.getAttribute("href"));
      syncFromHash();
      return;
    }
    const svc = e.target.closest("[data-service]");
    if (svc) {
      $("#f-type").value = svc.dataset.service;
      $("#f-type").closest(".field").classList.remove("is-invalid");
      $("#e-type").hidden = true;
      setTimeout(() => $("#f-name").focus({ preventScroll: true }), reduceMotion.matches ? 0 : 800);
    }
  });

  /* ---------- Clavier ---------- */
  document.addEventListener("keydown", (e) => {
    if (reel && !vmodal.hidden && ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      reelGo(e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1);
      return;
    }
    if (e.key === "Escape") {
      if (!vmodal.hidden) closeVideo();
      else if (!sheet.hidden) closeSheet();
      else if (toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
      return;
    }
    if (e.key !== "Tab") return;
    const layer = !vmodal.hidden ? vmodal : !sheet.hidden ? sheet : null;
    if (!layer) return;
    const items = $$('a[href], button:not([disabled]), iframe, video[controls], input, select, textarea', layer).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  if (/^#(projet-|mentions-legales)/.test(location.hash)) syncFromHash();

  /* ==========================================================================
     Formulaire : la demande arrive directement par email
     ========================================================================== */
  const form = $("#form");
  const status = $("#form-status");
  const submit = $("button[type=submit]", form);
  const rules = {
    name: (v) => (v.trim() ? "" : "Indiquez votre nom ou celui de votre marque."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Indiquez une adresse email valide, par exemple nom@domaine.fr."),
    type: (v) => (v ? "" : "Choisissez un type de projet."),
    message: (v) => (v.trim().length >= 10 ? "" : "Décrivez votre projet en quelques lignes."),
  };
  function check(name) {
    const field = form.elements[name];
    const msg = rules[name](field.value);
    const err = $(`#e-${name}`);
    field.closest(".field").classList.toggle("is-invalid", !!msg);
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) field.setAttribute("aria-describedby", `e-${name}`); else field.removeAttribute("aria-describedby");
    err.textContent = msg;
    err.hidden = !msg;
    return !msg;
  }
  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener("blur", () => { if (field.value) check(name); });
    ["input", "change"].forEach((ev) => field.addEventListener(ev, () => {
      if (field.closest(".field").classList.contains("is-invalid")) check(name);
    }));
  });
  function mailtoOf(d, subject) {
    const lines = [`Nom ou marque : ${d.name}`, `Email : ${d.email}`, `Type de projet : ${d.type}`];
    if (d.budget) lines.push(`Budget : ${d.budget}`);
    if (d.date) lines.push(`Date ou période : ${d.date}`);
    if (d.place) lines.push(`Lieu : ${d.place}`);
    lines.push("", d.message.trim());
    if (d.links) lines.push("", `Liens de référence : ${d.links}`);
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const invalid = Object.keys(rules).filter((n) => !check(n));
    if (invalid.length) { form.elements[invalid[0]].focus(); status.textContent = ""; return; }
    const d = Object.fromEntries(new FormData(form).entries());
    if (d._honey) return;
    const subject = `Nouveau projet : ${d.type} (${d.name})`;
    if (!CONTACT.formEndpoint) { window.location.href = mailtoOf(d, subject); return; }
    submit.disabled = true;
    submit.textContent = "Envoi en cours…";
    status.textContent = "";
    try {
      const res = await fetch(CONTACT.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          "Nom ou marque": d.name, email: d.email, "Type de projet": d.type,
          Budget: d.budget || "Non précisé", "Date ou période": d.date || "", Lieu: d.place || "",
          Projet: d.message, "Liens de référence": d.links || "",
          _subject: subject, _template: "table", _replyto: d.email, _honey: "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === "false") throw new Error(data.message || String(res.status));
      form.reset();
      status.textContent = "Demande envoyée. Je vous réponds sous 24 h.";
    } catch {
      status.innerHTML = `La demande n’est pas partie. <a href="${esc(mailtoOf(d, subject))}">Envoyez-la par email</a>, elle est déjà rédigée.`;
    } finally {
      submit.disabled = false;
      submit.textContent = "Envoyer la demande";
    }
  });
})();
