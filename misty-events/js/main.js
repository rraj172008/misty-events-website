/* Page behaviour: studio controls, occasions, WhatsApp messages. */
(function () {
  const C = window.SITE, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const design = { shape: "arch", palette: "rose", fullness: 85, sign: "Aarav turns one" };
  const shapeNames = { arch: "Full arch", half: "Half arch", ring: "Ring", columns: "Columns" };
  const fullnessName = (n) => (n < 35 ? "light" : n < 75 ? "medium" : "extra full");
  const wa = (text) => "https://wa.me/" + (C.whatsapp || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(text);

  /* ---------- Business details ---------- */
  $$('[data-text="name"]').forEach((e) => (e.textContent = C.name));
  $("#address").textContent = C.address;
  $("#mapLink").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.mapSearch);
  $$('[data-wa="hello"]').forEach((a) => (a.href = wa("Hi " + C.name + ", I would like to ask about balloon decoration.")));
  const show = (id, href, label) => { const a = $(id); a.href = href; if (label) a.textContent = label; a.parentElement.hidden = false; };
  if (C.phone) show("#callLink", "tel:" + C.phone.replace(/[^\d+]/g, ""), "Call " + C.phone);
  if (C.email) show("#mailLink", "mailto:" + C.email, C.email);
  if (C.instagram) show("#instaLink", C.instagram);
  if (C.hours) { $("#hours").textContent = C.hours; $("#hours").hidden = false; }
  if (C.preview) {
    $("#preview").hidden = false;
    document.head.append(Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" }));
  } else {
    const data = { "@context": "https://schema.org", "@type": "LocalBusiness", name: C.name, address: C.address, url: location.origin };
    if (C.phone) data.telephone = C.phone;
    if (C.instagram) data.sameAs = [C.instagram];
    document.head.append(Object.assign(document.createElement("script"), { type: "application/ld+json", textContent: JSON.stringify(data) }));
  }
  if (C.reviews.length) {
    $("#reviews").hidden = false;
    C.reviews.forEach((r) => {
      const f = document.createElement("figure"), q = document.createElement("blockquote"), n = document.createElement("figcaption");
      q.textContent = r.text; n.textContent = r.name; f.append(q, n); $("#reviewList").append(f);
    });
  }

  /* ---------- Studio ---------- */
  let stage = null;
  const paletteFor = (id) => Object.assign({ signInk: id === "midnight" ? "#8A5A00" : C.palettes[id].accent }, C.palettes[id]);

  Object.entries(C.palettes).forEach(([id, p]) => {
    const l = document.createElement("label");
    l.innerHTML = '<input type="radio" name="palette"><span class="dots"><i></i><i></i><i></i></span>';
    const input = l.querySelector("input");
    input.value = id; input.checked = id === design.palette; input.setAttribute("aria-label", p.label); l.title = p.label;
    [p.balloons[0], p.balloons[2], p.chrome].forEach((c, i) => (l.querySelectorAll("i")[i].style.background = c));
    $("#swatches").append(l);
  });

  function theme() {
    const p = C.palettes[design.palette];
    root.style.setProperty("--wall", p.wall); root.style.setProperty("--ink", p.ink);
    root.style.setProperty("--accent", p.accent); root.style.setProperty("--on-accent", p.onAccent);
    root.style.colorScheme = design.palette === "midnight" ? "dark" : "light";
    $('meta[name="theme-color"]').content = p.wall;
    $("#paletteName").textContent = p.label;
  }
  const designLines = () => [
    "Shape: " + shapeNames[design.shape],
    "Colours: " + C.palettes[design.palette].label,
    "Fullness: " + fullnessName(design.fullness),
    design.sign.trim() ? 'Board: "' + design.sign.trim() + '"' : "Board: no words"
  ];

  function update(change) {
    Object.assign(design, change);
    theme();
    if (stage) stage.set({ shape: design.shape, palette: paletteFor(design.palette), fullness: design.fullness, sign: design.sign });
    $("#stage").setAttribute("aria-label", "3D view of your balloon setup. " + designLines().join(". "));
    $("#sendDesign").href = wa("Hi " + C.name + ", I designed this on your website:\n" + designLines().join("\n") + "\n\nCan you tell me the price and if my date is free?");
    message();
  }
  function syncControls() {
    $('input[name="shape"][value="' + design.shape + '"]').checked = true;
    $('input[name="palette"][value="' + design.palette + '"]').checked = true;
    $("#sign").value = design.sign; $("#fullness").value = design.fullness;
  }

  $("#controls").addEventListener("submit", (e) => e.preventDefault());
  $("#controls").addEventListener("change", (e) => {
    if (e.target.name === "shape") update({ shape: e.target.value });
    if (e.target.name === "palette") update({ palette: e.target.value });
    if (e.target.id === "fullness") update({ fullness: +e.target.value });
  });
  $("#sign").addEventListener("input", (e) => {
    design.sign = e.target.value;
    if (stage) { stage.state.sign = design.sign; stage.redrawSign(); }
    clearTimeout(design.t); design.t = setTimeout(() => update({}), 700);
  });

  let toastTimer;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 2800); }

  $("#savePicture").addEventListener("click", () => {
    const p = C.palettes[design.palette];
    stage.picture(1200, 1200, p.wall, { text: C.name, colour: p.ink }).toBlob((blob) => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-balloon-design.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast("Picture saved. You can attach it in WhatsApp.");
    });
  });

  try {
    stage = window.createStage($("#stage"), {
      inset: (w) => (w > 960 ? Math.min(w * 0.42, 620) : 0),
      onPop: () => $("#hint").classList.add("gone")
    });
  } catch (e) {
    // No WebGL: show a picture, keep every control and message working
    $("#fallback").hidden = false; $("#savePicture").hidden = true; $("#hint").hidden = true;
  }

  /* ---------- Occasions ---------- */
  C.occasions.forEach((o, i) => {
    const p = C.palettes[o.palette], d = document.createElement("article");
    d.className = "panel" + (i === 0 ? " open" : "");
    d.style.cssText = "--p-wall:" + p.wall + ";--p-ink:" + p.ink + ";--p-accent:" + p.accent + ";--p-on:" + p.onAccent;
    d.innerHTML = '<img loading="lazy" alt="" width="900" height="1100"><h3><button type="button"></button></h3><div class="more"><p></p><button type="button" class="btn">Load into the studio</button></div>';
    const img = d.querySelector("img"), b = d.querySelector("h3 button");
    img.src = o.image; img.alt = o.name + " balloon setup"; b.textContent = o.name; b.setAttribute("aria-expanded", i === 0);
    d.querySelector("p").textContent = o.text;
    const open = () => $$(".panel").forEach((x) => { const on = x === d; x.classList.toggle("open", on); x.querySelector("h3 button").setAttribute("aria-expanded", on); });
    d.addEventListener("click", open);
    d.querySelector(".more .btn").addEventListener("click", () => {
      $("#occasionSelect").value = o.name;
      $("#studio").scrollIntoView();
      setTimeout(() => { update({ shape: o.shape, palette: o.palette, fullness: o.fullness, sign: o.sign }); syncControls(); }, 350);
    });
    $("#fan").append(d);
    $("#occasionSelect").append(new Option(o.name, o.name));
  });
  $("#occasionSelect").append(new Option("Something else", "Something else"));

  /* ---------- Booking message ---------- */
  const form = $("#booking-form"), now = new Date();
  form.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  function message() {
    const f = Object.fromEntries(new FormData(form));
    const day = f.date ? new Date(f.date + "T12:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
    const text = [
      "Hi " + C.name + (f.name.trim() ? ", this is " + f.name.trim() + "." : "."),
      "I need balloon decoration" + (f.occasion === "Something else" ? "" : " for: " + f.occasion) + ".",
      day ? "Date: " + day : null,
      "Venue: " + f.venue + (f.area.trim() ? ", " + f.area.trim() : ""),
      f.notes.trim() ? "Note: " + f.notes.trim() : null,
      "", "My design", ...designLines(), "", "Is the date free, and what would it cost?"
    ].filter((l) => l !== null).join("\n");
    $("#bubble").textContent = text; $("#sendBooking").href = wa(text);
  }
  form.addEventListener("input", message);
  form.addEventListener("submit", (e) => e.preventDefault());

  update({});
  if (document.fonts && document.fonts.load) document.fonts.load("80px Shrikhand").then(() => stage && stage.redrawSign());
})();
