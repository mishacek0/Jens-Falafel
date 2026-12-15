// Menydata – endre priser og retter her. featured: true = vises på forsiden.
window.MENU = [
  { id: "klassisk", name: "Klassisk Falafel", price: 149, cat: "retter", img: "falafel_wrap.jpg", tag: "Bestselger", featured: true, desc: "Sprø falafel, salat, syltet løk, tahini og varmt pitabrød." },
  { id: "wrap", name: "Falafel Wrap", price: 129, cat: "wraps", img: "ekstra_falafel.jpg", featured: true, desc: "Rullet i tynt brød med grønnsaker og hvitløkssaus." },
  { id: "wrap-humus", name: "Falafel Wrap med humus", price: 139, offer: 99, cat: "wraps", img: "falfel_tallerke.jpg", tag: "Tilbud", featured: true, desc: "Vår wrap med en god porsjon kremet humus." },
  { id: "bolle", name: "Falafelbolle", price: 129, cat: "wraps", img: "falafel_bolle.jpg", desc: "Myk bolle fylt med falafel, tomat og agurk." },
  { id: "sterk", name: "Ekstra Sterk Falafel", price: 149, cat: "retter", img: "tarelka.jpg", tag: "Sterk", featured: true, desc: "For deg som liker det hett – med chili og harissa." },
  { id: "shakshuka", name: "Shakshuka", price: 119, cat: "retter", img: "skovoroda.jpg", desc: "Egg i krydret tomatsaus, servert i panne med brød." },
  { id: "fries", name: "Falafel Fries", price: 79, cat: "smaretter", img: "falafel_fries.jpg", featured: true, desc: "Pommes frites med falafelkrydder og dipp." },
  { id: "humus", name: "Humus", price: 89, cat: "smaretter", img: "humus.jpg", tag: "Vegan", desc: "Hjemmelaget humus med olivenolje og paprika." },
  { id: "zalabia", name: "Zalabia", price: 89, cat: "dessert", img: "zalabia.jpg", featured: true, desc: "Sprø, søte smultringer med sirup." },
  { id: "halva", name: "Halva", price: 69, cat: "dessert", img: "halwa.jpg", desc: "Tradisjonell sesamdessert." },
  { id: "lassi", name: "Mango Lassi", price: 30, cat: "drikke", img: "mango.jpg", desc: "Kald og frisk yoghurtdrikk med mango." }
];
window.CATEGORIES = { alle: "Alle", retter: "Retter", wraps: "Wraps", smaretter: "Småretter", dessert: "Dessert", drikke: "Drikke" };
// Åpningstider (0 = søndag). 24 = midnatt.
window.HOURS = { 0: [13, 21], 1: [11, 22], 2: [11, 22], 3: [11, 22], 4: [11, 22], 5: [11, 24], 6: [11, 24] };
// Lim inn din Formspree-ID (f.eks. "xyzabcd") for å motta bestillinger og meldinger på e-post
window.FORMSPREE_ID = "";
