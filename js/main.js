(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const kr = n => n.toLocaleString("nb-NO") + " kr";
  const IMG = "images/web/";
  const byId = id => MENU.find(m => m.id === id);
  const priceOf = m => m.offer ?? m.price;

  /* ---------- meny-nav ---------- */
  const burger = $(".burger"), nav = $(".nav");
  burger?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  window.addEventListener("scroll", () => $(".header")?.classList.toggle("scrolled", scrollY > 10), { passive: true });

  /* ---------- kort ---------- */
  const card = m => `
    <article class="card reveal">
      <div class="card-img"><img src="${IMG + m.img}" alt="${m.name}" loading="lazy">
        ${m.tag ? `<span class="tag tag-${m.tag.toLowerCase()}">${m.tag}</span>` : ""}</div>
      <div class="card-body">
        <div class="card-top"><h3>${m.name}</h3>
          <div class="price">${m.offer ? `<s>${kr(m.price)}</s> ` : ""}<b>${kr(priceOf(m))}</b></div></div>
        <p>${m.desc}</p>
        <button class="btn btn-add" data-add="${m.id}">Legg i kurv <span>+</span></button>
      </div>
    </article>`;

  const popular = $("#popular");
  if (popular) popular.innerHTML = ["klassisk", "wrap-humus", "sterk", "fries", "humus", "halva"].map(id => card(byId(id))).join("");

  const grid = $("#menu-grid"), filters = $("#filters");
  if (grid && filters) {
    filters.innerHTML = Object.entries(CATEGORIES).map(([k, v], i) =>
      `<button class="chip${i ? "" : " active"}" data-cat="${k}">${v}</button>`).join("");
    const render = cat => {
      grid.innerHTML = MENU.filter(m => cat === "alle" || m.cat === cat).map(card).join("");
      observe();
    };
    filters.addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", filters).forEach(c => c.classList.toggle("active", c === b));
      render(b.dataset.cat);
    });
    render("alle");
  }

  /* ---------- karusell-piler ---------- */
  $$("[data-scroll]").forEach(btn => btn.addEventListener("click", () => {
    const t = $(btn.dataset.target);
    t.scrollBy({ left: (btn.dataset.scroll === "next" ? 1 : -1) * t.clientWidth * 0.8, behavior: "smooth" });
  }));

  /* ---------- handlekurv ---------- */
  const KEY = "jf-cart";
  let cart = JSON.parse(localStorage.getItem(KEY) || "{}");
  const save = () => { localStorage.setItem(KEY, JSON.stringify(cart)); drawCart(); };
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const total = () => Object.entries(cart).reduce((s, [id, q]) => s + (byId(id) ? priceOf(byId(id)) * q : 0), 0);

  function drawCart() {
    $$(".cart-count").forEach(el => { el.textContent = count(); el.hidden = !count(); });
    const list = $("#cart-items"); if (!list) return;
    const ids = Object.keys(cart).filter(byId);
    list.innerHTML = ids.length ? ids.map(id => { const m = byId(id); return `
      <li><img src="${IMG + m.img}" alt=""><div><b>${m.name}</b><small>${kr(priceOf(m))}</small></div>
        <div class="qty"><button data-dec="${id}" aria-label="Fjern én">−</button><span>${cart[id]}</span><button data-inc="${id}" aria-label="Legg til én">+</button></div></li>`; }).join("")
      : `<li class="empty">Kurven er tom. <a href="meny.html">Se menyen</a></li>`;
    $("#cart-total").textContent = kr(total());
    $("#checkout").hidden = !ids.length;
  }

  const drawer = $("#cart");
  const openCart = () => { drawer.classList.add("open"); document.body.classList.add("lock"); };
  const closeCart = () => { drawer.classList.remove("open"); document.body.classList.remove("lock"); };

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-add],[data-inc],[data-dec],[data-open-cart],[data-close-cart]");
    if (!t) return;
    if (t.dataset.add) { cart[t.dataset.add] = (cart[t.dataset.add] || 0) + 1; save(); toast(`${byId(t.dataset.add).name} lagt i kurven`); bump(); }
    if (t.dataset.inc) { cart[t.dataset.inc]++; save(); }
    if (t.dataset.dec) { if (--cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; save(); }
    if ("openCart" in t.dataset) openCart();
    if ("closeCart" in t.dataset) closeCart();
  });
  document.addEventListener("keydown", e => e.key === "Escape" && closeCart());
  const bump = () => { const b = $(".cart-btn"); b?.classList.remove("bump"); void b?.offsetWidth; b?.classList.add("bump"); };

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    let el = $(".toast"); if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.append(el); }
    el.textContent = msg; el.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2200);
  }

  /* ---------- skjema (bestilling + kontakt) ---------- */
  async function send(form, extra) {
    const data = Object.fromEntries(new FormData(form)); Object.assign(data, extra || {});
    if (!FORMSPREE_ID) { await new Promise(r => setTimeout(r, 600)); return true; } // demo-modus
    const res = await fetch("https://formspree.io/f/" + FORMSPREE_ID, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
    return res.ok;
  }
  function handle(form, getExtra, onOk) {
    form?.addEventListener("submit", async e => {
      e.preventDefault();
      const btn = $("button[type=submit]", form), status = $(".form-status", form);
      btn.disabled = true; btn.dataset.label ??= btn.textContent; btn.textContent = "Sender…";
      try {
        const ok = await send(form, getExtra?.());
        status.className = "form-status " + (ok ? "ok" : "err");
        status.textContent = ok ? (FORMSPREE_ID ? "Takk! Vi har mottatt det." : "Takk! (demo – ingenting ble sendt)") : "Noe gikk galt. Prøv igjen.";
        if (ok) { form.reset(); onOk?.(); }
      } catch { status.className = "form-status err"; status.textContent = "Ingen forbindelse. Prøv igjen."; }
      btn.disabled = false; btn.textContent = btn.dataset.label;
    });
  }
  handle($("#checkout"), () => ({
    _subject: "Ny bestilling – Jens Falafel",
    bestilling: Object.entries(cart).map(([id, q]) => `${q} × ${byId(id).name}`).join(", "),
    sum: kr(total()) }), () => { cart = {}; save(); });
  handle($("#contact-form"), () => ({ _subject: "Melding fra nettsiden" }));

  /* ---------- åpent nå ---------- */
  const open = $("#open-now");
  if (open) {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, day = d.getDay();
    const [o, c] = day === 0 ? [13, 21] : day === 5 || day === 6 ? [11, 24] : [11, 22];
    const isOpen = h >= o && h < c;
    open.textContent = isOpen ? "Åpent nå" : "Stengt nå"; open.classList.add(isOpen ? "on" : "off");
  }

  /* ---------- animasjon ---------- */
  const io = "IntersectionObserver" in window && new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  function observe() { $$(".reveal:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in")); }
  observe();

  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  drawCart();
})();
