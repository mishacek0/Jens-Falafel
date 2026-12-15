(() => {
  document.documentElement.classList.add("js");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const MENU = window.MENU || [], CATS = window.CATEGORIES || {}, HOURS = window.HOURS || {};
  const kr = n => n.toLocaleString("nb-NO") + " kr";
  const cost = d => d.offer ?? d.price;
  const byId = id => MENU.find(d => d.id === id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MINUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14"/></svg>';
  const PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

  /* header + nav */
  const header = $(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 8);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });
  const burger = $(".burger");
  burger && burger.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", open);
  });
  $$(".nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  /* open status + today's hours */
  const fmt = h => (h === 24 ? "00" : String(h).padStart(2, "0")) + ":00";
  function status() {
    const d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
    const [o, c] = HOURS[day] || [0, 0];
    if (h >= o && h < c) return { open: true, text: "Åpent nå · til " + fmt(c) };
    if (h < o) return { open: false, text: "Stengt · åpner " + fmt(o) };
    return { open: false, text: "Stengt · åpner i morgen " + fmt((HOURS[(day + 1) % 7] || [0])[0]) };
  }
  const st = status();
  $$("[data-status]").forEach(el => { el.textContent = st.text; el.classList.toggle("is-open", st.open); });
  const today = new Date().getDay();
  $$("[data-days]").forEach(li => { if (li.dataset.days.split(",").map(Number).includes(today)) li.classList.add("today"); });

  /* dish cards */
  const card = d => `
    <article class="dish" data-card="${d.id}">
      <div class="dish-img"><img src="images/web/${d.img}" alt="${esc(d.name)}" loading="lazy" width="600" height="450">
        ${d.tag ? `<span class="badge${d.offer || d.tag === "Sterk" ? " hot" : ""}">${esc(d.tag)}</span>` : ""}</div>
      <div class="dish-body">
        <div class="dish-top"><h3>${esc(d.name)}</h3>
          <p class="price">${d.offer ? `<s>${kr(d.price)}</s>` : ""}${kr(cost(d))}</p></div>
        <p class="desc">${esc(d.desc)}</p>
        <div class="dish-actions">
          <button type="button" class="btn btn-sm add-btn" data-add="${d.id}">Legg i kurven</button>
          <div class="qty" hidden><button type="button" data-dec="${d.id}" aria-label="Fjern én">${MINUS}</button><span>0</span><button type="button" data-inc="${d.id}" aria-label="Legg til én">${PLUS}</button></div>
        </div>
      </div>
    </article>`;

  const featured = $("#featured");
  if (featured) featured.innerHTML = MENU.filter(d => d.featured).map(card).join("");
  $$("[data-scroll]").forEach(b => b.addEventListener("click", () => {
    const row = $(b.dataset.target);
    row.scrollBy({ left: +b.dataset.scroll * row.clientWidth * 0.8, behavior: "smooth" });
  }));

  /* menu page */
  const grid = $("#menu-grid"), tabs = $("#tabs"), search = $("#search");
  let cat = "alle";
  function renderMenu() {
    const q = (search && search.value || "").trim().toLowerCase();
    const list = MENU.filter(d => (cat === "alle" || d.cat === cat) && (!q || (d.name + " " + d.desc).toLowerCase().includes(q)));
    grid.innerHTML = list.length ? list.map(card).join("") : '<p class="empty">Ingen retter passer søket ditt.</p>';
    syncCards();
  }
  if (grid) {
    const fromHash = location.hash.slice(1);
    if (CATS[fromHash]) cat = fromHash;
    tabs.innerHTML = Object.entries(CATS).map(([k, v]) => `<button type="button" class="tab" role="tab" data-cat="${k}" aria-selected="${k === cat}">${v}</button>`).join("");
    tabs.addEventListener("click", e => {
      const t = e.target.closest("[data-cat]"); if (!t) return;
      cat = t.dataset.cat;
      $$(".tab", tabs).forEach(b => b.setAttribute("aria-selected", b === t));
      history.replaceState(null, "", cat === "alle" ? location.pathname : "#" + cat);
      renderMenu();
    });
    search && search.addEventListener("input", renderMenu);
    renderMenu();
  }

  /* cart */
  const KEY = "jf-cart";
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const total = () => Object.entries(cart).reduce((s, [id, q]) => s + (byId(id) ? cost(byId(id)) * q : 0), 0);
  function change(id, n) {
    cart[id] = (cart[id] || 0) + n;
    if (cart[id] <= 0) delete cart[id];
    localStorage.setItem(KEY, JSON.stringify(cart));
    render();
    if (n > 0) $$("[data-cart-count]").forEach(el => { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); });
  }
  function syncCards() {
    $$("[data-card]").forEach(c => {
      const q = cart[c.dataset.card] || 0;
      $(".add-btn", c).hidden = q > 0;
      const s = $(".qty", c); s.hidden = !q; $("span", s).textContent = q;
    });
  }
  function render() {
    $$("[data-cart-count]").forEach(el => { el.textContent = count(); el.hidden = !count(); });
    const list = $("#cart-items");
    if (list) {
      const ids = Object.keys(cart).filter(byId);
      list.innerHTML = ids.length ? ids.map(id => {
        const d = byId(id), q = cart[id];
        return `<li class="cart-item"><img src="images/web/${d.img}" alt="">
          <div><strong>${esc(d.name)}</strong><small>${kr(cost(d))} · sum ${kr(cost(d) * q)}</small></div>
          <div class="qty"><button type="button" data-dec="${id}" aria-label="Fjern én">${MINUS}</button><span>${q}</span><button type="button" data-inc="${id}" aria-label="Legg til én">${PLUS}</button></div></li>`;
      }).join("") : '<li class="cart-empty">Kurven er tom.<br><a class="link" href="meny.html">Se menyen</a></li>';
      $("#cart-total").textContent = kr(total());
      $("#checkout").hidden = !ids.length;
    }
    syncCards();
  }

  /* toast */
  const toastEl = $("#toast"); let tTimer;
  function toast(msg) {
    if (!toastEl) return;
    $("span", toastEl).textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(tTimer); tTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* drawer */
  let lastFocus;
  function openCart() {
    lastFocus = document.activeElement;
    document.body.classList.add("cart-open");
    $("#done").hidden = true; $("#cart-main").hidden = false;
    setTimeout(() => $("#cart .icon-btn").focus(), 50);
  }
  function closeCart() {
    document.body.classList.remove("cart-open");
    lastFocus && lastFocus.focus && lastFocus.focus();
  }

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-add],[data-inc],[data-dec],[data-open-cart],[data-close-cart]");
    if (!t) return;
    if (t.dataset.add) { change(t.dataset.add, 1); toast(byId(t.dataset.add).name + " er lagt i kurven"); }
    else if (t.dataset.inc) change(t.dataset.inc, 1);
    else if (t.dataset.dec) change(t.dataset.dec, -1);
    else if (t.hasAttribute("data-open-cart")) { toastEl && toastEl.classList.remove("show"); openCart(); }
    else closeCart();
  });
  addEventListener("keydown", e => { if (e.key === "Escape") { closeCart(); document.body.classList.remove("nav-open"); } });

  /* forms */
  async function send(data) {
    if (!window.FORMSPREE_ID) { await new Promise(r => setTimeout(r, 500)); return true; }
    try {
      const r = await fetch("https://formspree.io/f/" + window.FORMSPREE_ID, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data)
      });
      return r.ok;
    } catch (e) { return false; }
  }

  const checkout = $("#checkout");
  checkout && checkout.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("button[type=submit]", checkout), f = new FormData(checkout);
    btn.disabled = true; btn.textContent = "Sender …";
    const lines = Object.entries(cart).filter(([id]) => byId(id)).map(([id, q]) => `${q} x ${byId(id).name}`);
    const nr = "JF-" + Math.floor(1000 + Math.random() * 9000);
    const ok = await send({ type: "Bestilling", ordre: nr, navn: f.get("navn"), telefon: f.get("telefon"), henting: f.get("henting"), retter: lines.join(", "), totalt: kr(total()) });
    btn.disabled = false; btn.textContent = "Bestill for henting";
    if (!ok) { toast("Noe gikk galt. Prøv igjen eller ring oss."); return; }
    $("#done-nr").textContent = nr;
    $("#done-time").textContent = f.get("henting").toLowerCase();
    cart = {}; localStorage.removeItem(KEY); render(); checkout.reset();
    $("#cart-main").hidden = true; $("#done").hidden = false;
  });

  const contact = $("#contact-form");
  contact && contact.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("button[type=submit]", contact);
    btn.disabled = true; btn.textContent = "Sender …";
    const ok = await send({ type: "Melding", ...Object.fromEntries(new FormData(contact)) });
    btn.disabled = false; btn.textContent = "Send melding";
    const msg = $("#contact-msg");
    msg.hidden = false;
    msg.textContent = ok ? "Takk for meldingen! Vi svarer innen én arbeidsdag." : "Noe gikk galt. Send oss gjerne en e-post i stedet.";
    if (ok) contact.reset();
  });

  /* reveal on scroll */
  const io = "IntersectionObserver" in window && new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  render();
})();
