/* Al Forno. No libraries. Everything on the page works without this file;
   it adds the scroll scenes, the menu tabs, the photo strips and the booking request.
   Every page loads this file, and each part runs only where its section exists. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const motion = root.classList.contains("motion");
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const between = (p, a, b) => clamp((p - a) / (b - a));

  /* ---- home page scroll scenes ---- */
  if (motion && $(".open")) {
    const nav = $(".nav"), open = $(".open"), stage = $(".stage"), words1 = $(".words"), flood = $(".flood");
    const bottle = $("#bottle"), bottleShadow = $("#bottle-shadow"), stream = $("#stream"), wineRect = $("#wine-rect"), wineTop = $("#wine-top");
    const words = $$(".say p span");
    const forkRow = $(".dish-fork"), spin = $("#spin");
    const washes = $$(".tint").map((el) => ({ el, wash: $(".wash", el) }));
    const strands = $$(".st").map((el) => ({ el, o: Number(el.dataset.o), v: -1 }));
    const night = $(".night"), photo = $(".lit .photo"), lit = $(".lit"), wax = $("#wax"), flame = $("#flame"), nightText = $(".night-text");
    const beams = $(".beams"), beamsImg = $("img", beams);
    const soft = (t) => t * t * (3 - 2 * t);
    const mix = (a, b, t) => a + (b - a) * t;
    let vh = 1, box = {}, eased = scrollY, queued = false;

    /* the inside of the glass, height by width, so the surface of the wine always meets the sides */
    const bowl = [[0, 55], [30, 57], [65, 52], [95, 36], [118, 15], [130, 3]];
    const inside = (y) => {
      const n = bowl.findIndex((b) => b[0] >= y);
      if (n < 0) return 0;                 // below the bottom of the bowl there is no wine to show
      if (n === 0) return bowl[0][1];
      const [a, ra] = bowl[n - 1], [b, rb] = bowl[n];
      return mix(ra, rb, (y - a) / (b - a));
    };
    const at = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; };
    const measure = () => {
      vh = stage.offsetHeight;
      if (!vh) return;                     // the page is not on screen
      const c = $(".candle").getBoundingClientRect(), l = lit.getBoundingClientRect();
      box = { open: at(open), say: at($(".say p")), fork: at(forkRow), washes: washes.map((w) => at(w.el)), night: at(night), beams: at(beams),
        candle: { x: c.left + c.width / 2 - l.left, y: c.top - l.top, h: c.height, r: Math.hypot(l.width, l.height) } };
      eased = scrollY;
      if (!queued) draw();
      root.classList.add("ready");
    };

    const draw = () => {
      if (!box.open || !stage.offsetHeight) { queued = false; return; }
      // the scenes glide after the scroll instead of jumping with each notch of the wheel
      const gap = scrollY - eased;
      eased = Math.abs(gap) < 0.5 || Math.abs(gap) > vh * 1.6 ? scrollY : eased + gap * 0.16;
      queued = eased !== scrollY;
      if (queued) requestAnimationFrame(draw);
      const y = eased;

      // 1. pick up the bottle, pour, fill the glass, put it down, and let the wine rise over the page
      if (y < box.open.top + box.open.h) {
        const p = clamp(y / (box.open.h - vh));
        // it is lifted straight up first, then turned about its middle, so it never swings into the title or off the edge
        const back = between(p, 0.6, 0.74);
        const raise = soft(between(p, 0.015, 0.15)) * (1 - soft(between(back, 0.3, 1)));
        const turn = soft(between(p, 0.07, 0.22)) * (1 - soft(between(back, 0, 0.75)));
        bottle.setAttribute("transform", `translate(${mix(255, 338, turn).toFixed(1)} ${mix(665, 208, raise).toFixed(1)}) rotate(${(104 * turn).toFixed(2)}) translate(0 -225)`);
        bottleShadow.style.opacity = clamp(1 - raise * 3).toFixed(2);

        const fill = between(p, 0.28, 0.58);
        const level = mix(136, 26, Math.pow(fill, 0.8));
        const surface = level + (fill > 0 && fill < 1 ? Math.sin(p * 260) * 0.7 : 0);
        wineRect.setAttribute("y", surface.toFixed(2));
        wineTop.setAttribute("cy", surface.toFixed(2));
        wineTop.setAttribute("rx", inside(level).toFixed(1));
        wineTop.setAttribute("ry", (inside(level) * 0.14).toFixed(1));
        wineTop.style.visibility = level < 124 ? "visible" : "hidden";

        const from = between(p, 0.54, 0.59), to = between(p, 0.23, 0.28), flowing = to - from > 0.03;
        stream.style.visibility = flowing ? "visible" : "hidden";
        if (flowing) {
          const end = 501 + level * 1.35, sway = Math.sin(p * 190) * 1.6;
          const d = `M556 264C584 262 ${594 + sway} 300 ${595 + sway} 372L596 ${end.toFixed(1)}`;
          for (const s of stream.children) { s.setAttribute("d", d); s.style.strokeDasharray = `${(to - from).toFixed(3)} 3`; s.style.strokeDashoffset = (-from).toFixed(3); }
        }

        const rise = soft(between(scrollY / (box.open.h - vh), 0.7, 0.9));   // tied to the page itself, which scrolls over it
        flood.style.transform = `translate3d(0, ${((1 - rise) * 110).toFixed(2)}%, 0)`;
        nav.style.pointerEvents = words1.style.pointerEvents = rise > 0.3 ? "none" : "";
      }

      // 2. the statement is written as it is read
      const s = between(y, box.say.top - vh * 0.85, box.say.top + box.say.h - vh * 0.55);
      words.forEach((el, i) => { el.style.opacity = (0.22 + 0.78 * between(s * words.length, i - 2, i + 2)).toFixed(2); });

      // 3. the fork twirls in a full plate of linguine
      if (y > box.fork.top - vh && y < box.fork.top + box.fork.h) {
        const t = between(y, box.fork.top - vh * 0.7, box.fork.top + box.fork.h - vh * 0.75);
        const turn = t * Math.PI * 9;
        spin.setAttribute("transform", `scale(${(Math.cos(turn) * 0.72 + 0.28 * Math.sign(Math.cos(turn) || 1)).toFixed(3)} 1)`);
        const w = t * 1.09;
        strands.forEach((q) => {
          const v = clamp((w - q.o) * 13);
          if (v === q.v) return;
          q.v = v;
          q.el.style.visibility = v ? "visible" : "hidden";
          q.el.style.strokeDashoffset = (1 - v).toFixed(3);
        });
      }

      // 4. the colour is brushed over each engraving as it comes up the page
      washes.forEach(({ wash }, i) => {
        const b = box.washes[i];
        if (y < b.top - vh || y > b.top + b.h) return;
        const t = between(y, b.top - vh * 0.7, b.top + b.h * 0.5 - vh * 0.36);
        const e = mix(-30, 100, t);
        wash.style.maskImage = wash.style.webkitMaskImage = t >= 1 ? "none" : `linear-gradient(115deg, #000 ${e.toFixed(1)}%, transparent ${(e + 30).toFixed(1)}%)`;
      });

      // 5. the candle is lit, the engraving warms into the real room, and the wax burns down
      if (y > box.night.top - vh && y < box.night.top + box.night.h) {
        const t = between(y, box.night.top - vh * 0.35, box.night.top + box.night.h - vh);
        const burn = soft(between(t, 0.2, 1)) * 105;
        const light = soft(between(t, 0.08, 0.85));
        wax.setAttribute("transform", `translate(0 ${burn.toFixed(1)})`);
        flame.style.transform = `scale(${soft(between(t, 0.02, 0.14)).toFixed(3)})`;
        const b = box.candle, r = Math.max(1, light * b.r * 1.5);
        const mask = `radial-gradient(circle ${r.toFixed(0)}px at ${b.x.toFixed(0)}px ${(b.y + b.h * (90 + burn) / 550).toFixed(0)}px, #000 25%, transparent)`;
        photo.style.maskImage = photo.style.webkitMaskImage = mask;
        nightText.style.opacity = (0.25 + 0.75 * between(t, 0.05, 0.3)).toFixed(2);
      }

      const b = between(y, box.beams.top - vh, box.beams.top + box.beams.h);
      beamsImg.style.transform = `translate3d(0, ${((b - 0.5) * 0.18 * box.beams.h).toFixed(1)}px, 0)`;
    };

    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
    new ResizeObserver(measure).observe(document.body);
    addEventListener("resize", measure);
    measure();

    stage.addEventListener("focusin", (e) => { if (scrollY > vh * 0.3 && e.target.matches(":focus-visible")) scrollTo(0, 0); });
  }

  /* ---- things that arrive as you reach them ---- */
  if (motion) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove("waiting"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -12% 0px" });
    $$("[data-rise], .reveal").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("waiting"); io.observe(el); }
    });
  }

  /* ---- menu tabs ---- */
  const tabs = $$(".tab");
  const panels = $$(".panel");
  const pick = (i, byHand) => {
    tabs.forEach((t, n) => {
      t.setAttribute("aria-selected", n === i);
      t.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
      panels[n].classList.toggle("swap", byHand && n === i);
    });
    if (byHand) {
      const bar = tabs[i].parentElement;
      bar.scrollTo({ left: tabs[i].offsetLeft - (bar.clientWidth - tabs[i].offsetWidth) / 2, behavior: motion ? "smooth" : "auto" });
    }
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(i, true));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      const to = step ? (i + step + tabs.length) % tabs.length : { Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      pick(to, true);
      tabs[to].focus({ preventScroll: true });
    });
  });
  panels.forEach((p) => { p.setAttribute("role", "tabpanel"); p.tabIndex = 0; });
  /* menu.html#panel-wine opens on the wine */
  const named = () => tabs.findIndex((t) => "#" + t.getAttribute("aria-controls") === location.hash);
  if (tabs.length) {
    pick(named() < 0 ? tabs.findIndex((t) => t.id === "tab-oven") : named(), false);
    addEventListener("hashchange", () => { if (named() >= 0) pick(named(), false); });
    if (named() >= 0) requestAnimationFrame(() => scrollTo(0, 0));
  }

  /* ---- photo strips ---- */
  $$(".pics").forEach((box) => {
    const strip = $(".strip", box), items = $$("li", strip), [back, on] = $$("[data-rail]", box);
    if (!back) return;
    const near = () => {
      const pad = parseFloat(getComputedStyle(strip).paddingLeft), x = strip.scrollLeft;
      return items.reduce((best, el, i) => (Math.abs(el.offsetLeft - strip.offsetLeft - pad - x) < Math.abs(items[best].offsetLeft - strip.offsetLeft - pad - x) ? i : best), 0);
    };
    const move = (d) => {
      const pad = parseFloat(getComputedStyle(strip).paddingLeft), to = items[Math.min(items.length - 1, Math.max(0, near() + d))];
      strip.scrollTo({ left: to.offsetLeft - strip.offsetLeft - pad, behavior: motion ? "smooth" : "auto" });
    };
    const state = () => { back.parentElement.hidden = strip.scrollWidth <= strip.clientWidth + 4; back.disabled = strip.scrollLeft < 4; on.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4; };
    back.addEventListener("click", () => move(-1));
    on.addEventListener("click", () => move(1));
    strip.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); move(d); } });
    strip.addEventListener("scroll", state, { passive: true });
    new ResizeObserver(state).observe(strip);
  });

  /* ---- contact message: opens the visitor's own email app ---- */
  const note = $("#message-form");
  if (note) {
    note.noValidate = true;
    const ask = { name: "Tell us your name.", message: "Write us a message." };
    const filled = (c) => {
      const msg = c.value.trim() ? "" : ask[c.name];
      $(`#${c.id}-err`).textContent = msg;
      if (msg) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid");
      return !msg;
    };
    note.addEventListener("change", (e) => { if (e.target.required) filled(e.target); });
    // clear an error while typing, so the button does not move under the pointer
    note.addEventListener("input", (e) => { if (e.target.hasAttribute("aria-invalid")) filled(e.target); });
    note.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = $$("[required]", note).filter((c) => !filled(c));
      if (bad.length) return bad[0].focus();
      const get = (n) => note.elements[n].value.trim();
      const lines = [get("message"), "", get("name")].concat(get("phone") || []);
      location.href = `mailto:info@alfornorestaurant.co.uk?subject=${encodeURIComponent(`Message from ${get("name")}`)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
      $("#m-status").textContent = "Your email app should open with the message written. Press send there. If nothing opened, call us on 01603 663994.";
    });
  }

  /* ---- booking request: opens the visitor's email with everything filled in ---- */
  const form = $("#request");
  if (!form) return;
  const status = $("#status");
  const field = (n) => form.elements[n];
  const kind = () => form.elements.kind.value;
  const now = new Date();
  field("date").min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  /* lunch is offered on Saturdays, so the lunch times can only be picked for a Saturday */
  const lunch = $$("[data-lunch]", form);
  const times = () => {
    const sat = new Date(field("date").value + "T12:00").getDay() === 6;
    lunch.forEach((o) => { o.disabled = !sat; o.textContent = sat ? o.value : `${o.value} (Saturday only)`; });
    if (field("time").selectedOptions[0]?.disabled) field("time").value = "17:00";
  };
  const sync = () => {
    times();
    $$("[data-for]", form).forEach((el) => {
      const on = el.dataset.for.split(" ").includes(kind());
      el.hidden = !on;
      $$("input, select", el).forEach((c) => (c.disabled = !on));
    });
    $("label[for=date]").textContent = kind() === "room" ? "Arriving" : "Date";
    status.textContent = "";
    if (field("date").getAttribute("aria-invalid")) check(field("date"));
  };
  const check = (c) => {
    let msg = "";
    if (!c.disabled) {
      const v = c.value.trim();
      if (c.required && !v) msg = { date: "Pick a date.", name: "Tell us your name.", phone: "Add a phone number so we can confirm." }[c.name] || "Fill this in.";
      else if (c.name === "date" && v < c.min) msg = "That date has passed. Pick a later one.";
      else if (c.name === "date" && kind() === "table" && new Date(v + "T12:00").getDay() === 0) msg = "The kitchen is closed on Sundays. Pick Monday to Saturday.";
      else if (c.name === "phone" && v.replace(/\D/g, "").length < 10) msg = "Check the phone number, it looks short.";
    }
    const out = $(`#${c.name}-err`);
    if (out) out.textContent = msg;
    if (msg) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid");
    return !msg;
  };
  form.noValidate = true;
  form.addEventListener("change", (e) => {
    if (e.target.name === "date") times();
    if (e.target.name === "kind") sync();
    else if (e.target.required) check(e.target);
  });
  form.addEventListener("input", (e) => { if (e.target.hasAttribute("aria-invalid")) check(e.target); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = $$("[required]", form).filter((c) => !check(c));
    if (bad.length) return bad[0].focus();
    const day = new Date(field("date").value + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const what = { table: "Table", room: "Room", function: "Function room" }[kind()];
    const lines = [`${what} request`, "", `Name: ${field("name").value.trim()}`, `Phone: ${field("phone").value.trim()}`, `Guests: ${field("guests").value}`];
    if (kind() === "room") lines.push(`Arriving: ${day}`, `Nights: ${field("nights").value}`, `Room: ${field("room").value}`);
    else lines.push(`Date: ${day}`, `Time: ${field("time").value}`);
    if (field("note").value.trim()) lines.push("", field("note").value.trim());
    location.href = `mailto:info@alfornorestaurant.co.uk?subject=${encodeURIComponent(`${what} request, ${day}`)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
    status.textContent = "Your email app should open with the request written. Press send there. If nothing opened, call us on 01603 663994.";
  });
  $$("[data-room]").forEach((a) => a.addEventListener("click", () => {
    form.elements.kind.value = "room";
    sync();
    field("room").value = a.dataset.room;
  }));
  $$("[data-kind]").forEach((a) => a.addEventListener("click", () => { form.elements.kind.value = a.dataset.kind; sync(); }));
  const asked = new URLSearchParams(location.search).get("room");   // book.html?room=5
  if (/^([1-9]|1[0-2])$/.test(asked || "")) { form.elements.kind.value = "room"; sync(); field("room").value = `Room ${asked}`; }
  else sync();
})();
