(() => {
  // COLE AQUI o endereço do Instagram do site, ex.: "https://www.instagram.com/nomedoperfil/"
  const INSTAGRAM_URL = "";

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     PARTE A — PALCO ZÊNITE (Entrada, Parallax, Saída e HUD)
     ========================================================= */
  (function initZeniteHero() {
    const titulo = $("#hero-titulo");
    const palcoWrap = $("#inicio");
    const muro = $("#zen-muro");
    const veu = $("#zen-veu");
    const ui = $("#zen-ui");
    const navEl = $("#topo-nav");
    const camadas = $$(".zen-camada[data-prof]");

    // 1. Entrada letra a letra por máscara no nome gigante
    if (titulo) {
      const texto = titulo.textContent.trim();
      titulo.textContent = "";
      [...texto].forEach((ch, idx) => {
        const wrap = el("span", { className: "letra-wrap" });
        const span = el("span", { className: "letra", textContent: ch });
        span.style.transitionDelay = `${140 + idx * 55}ms`;
        wrap.append(span);
        titulo.append(wrap);
      });
      requestAnimationFrame(() => titulo.classList.add("visivel"));
    }

    // 2. Animação sequencial dos traços do palográfico na ilha flutuante
    const grupoTracos = $("#hero-tracos-grupo");
    if (grupoTracos) {
      const pathOriginal = grupoTracos.querySelector("path");
      if (pathOriginal) {
        const comandos = pathOriginal.getAttribute("d").match(/M[^M]+/g) || [];
        grupoTracos.innerHTML = "";
        const tracos = comandos.map(cmd => {
          const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
          p.setAttribute("d", cmd.trim());
          grupoTracos.appendChild(p);
          return p;
        });

        const ciclarTracos = () => {
          tracos.forEach(p => p.classList.remove("visivel"));
          tracos.forEach((p, i) => {
            setTimeout(() => p.classList.add("visivel"), 240 + i * 95);
          });
          setTimeout(ciclarTracos, 240 + tracos.length * 95 + 1800);
        };
        if (!reducedMotion) ciclarTracos();
      }
    }

    // 3. HUD vivo (contagem inicial + relógio em tempo real)
    const hudRelogio = $("#hud-relogio");
    const hudRitmo = $("#hud-ritmo");
    const atualizarRelogio = () => {
      if (!hudRelogio) return;
      const agora = new Date();
      hudRelogio.textContent =
        String(agora.getHours()).padStart(2, "0") + ":" +
        String(agora.getMinutes()).padStart(2, "0");
    };
    atualizarRelogio();
    setInterval(atualizarRelogio, 15000);

    if (hudRitmo && !reducedMotion) {
      let v = 0;
      const alvo = 120;
      const step = () => {
        v += Math.ceil((alvo - v) * 0.14);
        hudRitmo.textContent = v;
        if (v < alvo) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    // 4. Grão de filme em canvas (180px saltando)
    const graoCv = $("#grao");
    if (graoCv && !reducedMotion) {
      const gg = graoCv.getContext("2d");
      const tile = document.createElement("canvas");
      tile.width = tile.height = 180;
      const tg = tile.getContext("2d");
      const img = tg.createImageData(180, 180);
      for (let i = 0; i < img.data.length; i += 4) {
        const val = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = val;
        img.data[i + 3] = 36;
      }
      tg.putImageData(img, 0, 0);

      const resizeGrao = () => {
        graoCv.width = innerWidth;
        graoCv.height = innerHeight;
      };
      resizeGrao();
      addEventListener("resize", resizeGrao);

      setInterval(() => {
        if (document.hidden) return;
        gg.clearRect(0, 0, graoCv.width, graoCv.height);
        const ox = -Math.floor(Math.random() * 160);
        const oy = -Math.floor(Math.random() * 160);
        for (let x = ox; x < graoCv.width; x += 160) {
          for (let y = oy; y < graoCv.height; y += 160) {
            gg.drawImage(tile, x, y);
          }
        }
      }, 110);
    }

    // 5. Parallax do cursor + Saída na rolagem (câmera descendo para dentro da nuvem)
    let targetMx = 0, targetMy = 0, curMx = 0, curMy = 0;
    let curP = 0, lastScrollY = scrollY;

    if (matchMedia("(hover: hover)").matches && !reducedMotion) {
      addEventListener("pointermove", e => {
        targetMx = (e.clientX / innerWidth - 0.5) * 2;
        targetMy = (e.clientY / innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    // Nav some ao descer e volta ao subir
    addEventListener("scroll", () => {
      const y = scrollY;
      if (navEl && !$("#nav").classList.contains("open")) {
        if (y > 120 && y > lastScrollY + 6) navEl.classList.add("oculta");
        else if (y < lastScrollY - 6 || y <= 80) navEl.classList.remove("oculta");
        navEl.classList.toggle("sobre-papel", y > innerHeight * 1.4);
      }
      lastScrollY = y;
    }, { passive: true });

    if (!reducedMotion && palcoWrap) {
      const animarPalco = () => {
        requestAnimationFrame(animarPalco);
        if ($("#home").hidden) return;

        curMx += (targetMx - curMx) * 0.08;
        curMy += (targetMy - curMy) * 0.08;

        const maxScroll = Math.max(1, palcoWrap.offsetHeight - innerHeight);
        const rawP = Math.min(1, Math.max(0, scrollY / maxScroll));
        curP += (rawP - curP) * 0.14;

        camadas.forEach(c => {
          const prof = parseFloat(c.dataset.prof || "0");
          const saida = parseFloat(c.dataset.saida || "0");
          const px = -curMx * 26 * prof;
          const py = -curMy * 14 * prof - curP * saida * innerHeight * 0.65;

          if (c.classList.contains("zen-ilha-wrap")) {
            const esc = 1 - curP * 0.14;
            const op = curP < 0.28 ? 1 : Math.max(0, 1 - (curP - 0.28) / 0.30);
            c.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${esc})`;
            c.style.opacity = op.toFixed(3);
          } else if (c.classList.contains("zen-nuvens-frente")) {
            const esc = 1 + curP * 0.32;
            c.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${esc})`;
          } else {
            c.style.transform = `translate3d(${px}px, ${py}px, 0)`;
          }
        });

        if (muro) {
          const muroY = Math.max(0, (1 - curP * 1.18) * 105);
          muro.style.transform = `translate3d(0, ${muroY}%, 0)`;
        }
        if (ui) {
          const uiOp = Math.max(0, 1 - curP / 0.32);
          ui.style.opacity = uiOp.toFixed(3);
          ui.style.transform = `translate3d(0, ${-curP * 90}px, 0)`;
        }
        if (veu) {
          const veuOp = curP < 0.5 ? 0 : Math.min(1, (curP - 0.5) / 0.42);
          veu.style.opacity = veuOp.toFixed(3);
        }
      };
      animarPalco();
    }
  })();

  /* =========================================================
     PARTE B — FUNCIONALIDADES ORIGINAIS DO SEU PSICO
     ========================================================= */
  $$(".insta").forEach(a => {
    if (INSTAGRAM_URL) a.href = INSTAGRAM_URL;
    else {
      a.href = "#contato";
      a.removeAttribute("target");
      a.addEventListener("click", e => {
        e.preventDefault();
        a.parentNode.querySelector(".aviso").textContent = "O Instagram do Seu Psico será divulgado em breve.";
      });
    }
  });

  /* Navegação e troca entre Home e Área de Testes */
  const menu = $("#menu"), nav = $("#nav");
  const setMenu = open => {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  menu.onclick = () => setMenu(!nav.classList.contains("open"));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  function route() {
    const id = location.hash.slice(1) || "inicio";
    if (id === "conteudo") return;
    const tests = id === "testes";
    if (!tests && running) finish(false);
    $("#home").hidden = tests;
    $("#testes").hidden = !tests;
    $$("nav a").forEach(a =>
      a.hash === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")
    );
    if (tests || id === "inicio") scrollTo(0, 0);
    else document.getElementById(id)?.scrollIntoView();
  }
  $$('a[href^="#"]:not(.insta):not(.skip)').forEach(a =>
    a.addEventListener("click", () => setMenu(false))
  );

  /* Cronômetro único, usado por todos os testes */
  let running = false, tick = 0, total = 300, began = 0, current = "palo", game = null;
  const fmt = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const chosen = () => Math.round(Math.min(60, Math.max(0.5, parseFloat($("#mins").value) || 5)) * 60);
  const elapsed = () => (Date.now() - began) / 1000;
  const say = t => ($("#live").textContent = t);
  $("#mins").oninput = () => { if (!running) $("#clock").textContent = fmt(chosen()); };

  function start() {
    total = chosen();
    $("#mins").value = total / 60;
    began = Date.now();
    running = true;
    $("#timer").classList.add("on");
    $("#start").disabled = $("#mins").disabled = true;
    $("#stop").disabled = false;
    if (!TESTS[current].free) {
      $("#stage").replaceChildren();
      game = TESTS[current].run($("#stage"));
    }
    tick = setInterval(() => {
      const left = Math.max(0, Math.ceil(total - elapsed()));
      $("#clock").textContent = fmt(left);
      game.tick?.(elapsed());
      if (!left) finish(true);
    }, 200);
    say("Teste iniciado.");
    $("#stage").scrollIntoView({ block: "nearest" });
  }

  function finish(timeUp) {
    if (!running) return;
    const used = Math.min(total, Math.round(elapsed()));
    running = false;
    clearInterval(tick);
    $("#timer").classList.remove("on");
    $("#start").disabled = $("#mins").disabled = false;
    $("#stop").disabled = true;
    $("#start").textContent = "Refazer";
    const res = game.end(used);
    if (TESTS[current].free) {
      $("#start").textContent = "Iniciar";
      $("#clock").textContent = fmt(timeUp ? 0 : chosen());
      say(timeUp ? "Tempo esgotado." : "Cronômetro encerrado.");
      return;
    }
    $("#stage").replaceChildren(
      el("h3", { textContent: timeUp ? "Tempo esgotado. Seu resultado" : "Seu resultado" }),
      el("p", { textContent: "Tempo usado: " + fmt(used) }),
      ...res
    );
    say("Teste encerrado.");
  }
  $("#start").onclick = start;
  $("#stop").onclick = () => finish(false);

  const table = rows =>
    el("table", {}, ...rows.map(r => el("tr", {}, el("th", { textContent: r[0], scope: "row" }), el("td", { textContent: r[1] }))));
  const toggle = (label, text) => {
    const b = el("button", { type: "button", className: "cell", textContent: text });
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", label);
    b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
    return b;
  };
  const isOn = b => b.getAttribute("aria-pressed") === "true";

  /* 1. Palográfico */
  function palo(stage) {
    const info = el("p", { className: "muted" }), cv = el("canvas", { tabIndex: 0 });
    cv.setAttribute("aria-label", "Folha de traços. Arraste de cima para baixo ou pressione a barra de espaço para fazer um traço.");
    const clear = el("button", { type: "button", className: "btn alt", textContent: "Nova folha" });
    stage.append(info, cv, el("p", {}, clear));
    const counts = [0, 0, 0, 0, 0];
    let strokes = [], from = null, nx = 20, ny = 20, part = 0;
    const g = cv.getContext("2d");
    const line = s => { const w = cv.clientWidth; g.beginPath(); g.moveTo(s[0] * w, s[1]); g.lineTo(s[2] * w, s[3]); g.stroke(); };
    const draw = () => {
      const r = devicePixelRatio || 1;
      cv.width = cv.clientWidth * r;
      cv.height = cv.clientHeight * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      g.strokeStyle = "#14233A";
      g.lineWidth = 2;
      g.lineCap = "round";
      strokes.forEach(line);
    };
    const label = () => (info.textContent = `Intervalo ${part + 1} de 5 · ${counts[part]} traços neste intervalo`);
    const add = (x1, y1, x2, y2) => { const w = cv.clientWidth, s = [x1 / w, y1, x2 / w, y2]; strokes.push(s); line(s); };
    const count = () => { counts[part]++; label(); };
    const point = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.onpointerdown = e => { from = point(e); cv.setPointerCapture(e.pointerId); };
    cv.onpointerup = e => {
      if (!from || !running) return;
      const [x, y] = point(e), dx = Math.abs(x - from[0]), dy = Math.abs(y - from[1]);
      if (dy >= 8 && dy > dx) { add(from[0], from[1], x, y); count(); nx = x + 10; ny = Math.min(from[1], y); }
      from = null;
    };
    cv.onpointercancel = () => (from = null);
    cv.onkeydown = e => {
      if (e.code !== "Space") return;
      e.preventDefault();
      if (e.repeat || !running) return;
      if (nx > cv.clientWidth - 10) { nx = 20; ny += 40; }
      if (ny > cv.clientHeight - 30) { strokes = []; ny = 20; draw(); }
      add(nx, ny, nx, ny + 25);
      nx += 10;
      count();
    };
    clear.onclick = () => { strokes = []; nx = ny = 20; draw(); };
    addEventListener("resize", draw);
    draw();
    label();
    return {
      tick(t) {
        const p = Math.min(4, Math.floor(t / (total / 5)));
        if (p !== part) { part = p; add(nx, ny + 12, nx + 22, ny + 12); nx += 32; label(); say("Sinal: começou o intervalo " + (p + 1)); }
      },
      end(used) {
        removeEventListener("resize", draw);
        const done = used >= total, n = done ? 5 : part + 1, c = counts.slice(0, n), sum = c.reduce((a, b) => a + b, 0);
        const out = [table([...c.map((v, i) => ["Intervalo " + (i + 1), v + " traços"]), ["Total", sum + " traços"]])];
        if (done && sum) {
          const nor = (c.slice(1).reduce((a, v, i) => a + Math.abs(v - c[i]), 0) * 100) / sum;
          out.push(el("p", { textContent: `Oscilação de ritmo entre intervalos: ${nor.toFixed(1)}%. Quanto menor, mais constante foi a quantidade de traços.` }));
        } else out.push(el("p", { textContent: "Complete o tempo todo para ver a oscilação de ritmo." }));
        return out;
      }
    };
  }

  /* 2. Memória de figuras */
  function mem(stage) {
    const all = ["★","●","■","▲","◆","♣","♠","♥","♦","☀","☂","☎","✈","⚑","⚙","✂","✉","☕","♫","⌂","⚓","✚","☾","⚡"].map(s => s + "︎");
    const mix = shuffle([...all]), seen = mix.slice(0, 10), options = shuffle(mix.slice(0, 20));
    let recall = false, buttons = [];
    const msg = el("p"), grid = el("div", { className: "cells" }, ...seen.map(s => el("div", { className: "cell", textContent: s })));
    const ready = el("button", { type: "button", className: "btn", textContent: "Já memorizei" });
    stage.append(msg, grid, ready);
    const ask = () => {
      if (recall) return;
      recall = true;
      ready.remove();
      msg.textContent = "Marque as 10 figuras que apareceram.";
      buttons = options.map((s, i) => toggle("Figura " + (i + 1) + ": " + s, s));
      grid.replaceChildren(...buttons);
      say(msg.textContent);
    };
    ready.onclick = ask;
    return {
      tick(t) { if (recall) return; const left = Math.ceil(30 - t); if (left <= 0) ask(); else msg.textContent = `Memorize as 10 figuras. Elas somem em ${left} s.`; },
      end() {
        if (!recall) return [el("p", { textContent: "O teste terminou antes da fase de respostas." })];
        const m = buttons.filter(isOn), hit = m.filter(b => seen.includes(b.textContent)).length;
        return [table([["Acertos", hit + " de 10"], ["Marcações erradas", m.length - hit], ["Esquecidas", 10 - hit]])];
      }
    };
  }

  /* 3. Atenção concentrada */
  function aten(stage) {
    const sym = ["▲","▼","◀","▶","△","▽","◁","▷"].map(s => s + "︎");
    const names = ["cheia para cima","cheia para baixo","cheia para a esquerda","cheia para a direita","vazada para cima","vazada para baixo","vazada para a esquerda","vazada para a direita"];
    const targets = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2);
    const list = Array.from({ length: 96 }, () => (Math.random() < 0.25 ? targets[rnd(2)] : rnd(8)));
    const buttons = list.map((k, i) => toggle(`Item ${i + 1}: seta ${names[k]}`, sym[k]));
    stage.append(el("p", { className: "big", textContent: "Modelos: " + targets.map(k => sym[k]).join("  ") }), el("div", { className: "cells" }, ...buttons));
    return {
      end() {
        let hit = 0, wrong = 0, miss = 0;
        buttons.forEach((b, i) => { const t = targets.includes(list[i]); if (isOn(b)) t ? hit++ : wrong++; else if (t) miss++; });
        return [table([["Acertos", hit], ["Erros", wrong], ["Omissões", miss]])];
      }
    };
  }

  /* 4. Sequências lógicas */
  function logi(stage) {
    let hit = 0, done = 0;
    const make = () => {
      const a = 1 + rnd(9), d = 2 + rnd(7), kind = rnd(4);
      let s;
      if (kind === 0) s = [0, 1, 2, 3, 4].map(i => a + i * d);
      else if (kind === 1) s = [0, 1, 2, 3, 4].map(i => a * 2 ** i);
      else if (kind === 2) s = [0, 1, 2, 3, 4].map(i => a + (i * (i + 1) / 2) * d);
      else { s = [a, a + d]; while (s.length < 5) s.push(s.at(-1) + s.at(-2)); }
      const answer = s.pop(), opts = new Set([answer]);
      while (opts.size < 4) opts.add(Math.max(0, answer + (rnd(2) ? 1 : -1) * (1 + rnd(8))));
      const row = el("div", { className: "row" }, ...shuffle([...opts]).map(v => {
        const b = el("button", { type: "button", className: "btn alt", textContent: v });
        b.onclick = () => { if (!running) return; done++; if (v === answer) hit++; make(); stage.querySelector("button").focus({ preventScroll: true }); };
        return b;
      }));
      stage.replaceChildren(el("p", { textContent: `Questão ${done + 1}. Qual número vem depois?` }), el("p", { className: "big", textContent: s.join(" · ") + " · ?" }), row);
    };
    make();
    return { end() { return [table([["Respondidas", done], ["Acertos", hit], ["Erros", done - hit]])]; } };
  }

  /* 5. Jogo da memória */
  function pares(stage) {
    const icons = shuffle(["★","●","■","▲","♣","♠","♥","♦","⚓","✈","☂","☎"].map(c => c + "︎")).slice(0, 8);
    let open = [], found = 0, moves = 0, wait = 0;
    const info = el("p", { textContent: "Encontre os 8 pares." }), grid = el("div", { className: "cells pares" });
    const show = (c, on) => {
      c.textContent = on ? c.dataset.s : "?";
      c.classList.toggle("fechada", !on);
      c.setAttribute("aria-label", "Carta " + c.dataset.n + (on ? ": " + c.dataset.s : ", virada para baixo"));
    };
    shuffle([...icons, ...icons]).forEach((icon, i) => {
      const c = el("button", { type: "button", className: "cell" });
      c.dataset.s = icon;
      c.dataset.n = i + 1;
      show(c, false);
      c.onclick = () => {
        if (!running || wait || open.includes(c) || c.classList.contains("achada")) return;
        show(c, true);
        open.push(c);
        if (open.length < 2) return;
        moves++;
        const [a, b] = open;
        if (a.dataset.s === b.dataset.s) {
          a.classList.add("achada");
          b.classList.add("achada");
          open = [];
          found++;
          if (found === 8) finish(false);
        } else wait = setTimeout(() => { show(a, false); show(b, false); open = []; wait = 0; }, 900);
        info.textContent = `Pares: ${found} de 8 · Jogadas: ${moves}`;
      };
      grid.append(c);
    });
    stage.append(info, grid);
    return { end() { clearTimeout(wait); return [table([["Pares encontrados", found + " de 8"], ["Jogadas", moves]])]; } };
  }

  /* 6. Memória de números */
  function nums(stage) {
    let size = 4, best = 0, right = 0, tries = 0, wait = 0;
    const round = () => {
      const seq = Array.from({ length: size }, () => rnd(10)).join("");
      stage.replaceChildren(el("p", { textContent: `Memorize os ${size} números.` }), el("p", { className: "big", textContent: seq }));
      wait = setTimeout(() => {
        const field = el("input", { type: "text", inputMode: "numeric", autocomplete: "off" });
        field.setAttribute("aria-label", "Digite os números na ordem");
        const form = el("form", { className: "row" }, field, el("button", { className: "btn", textContent: "Confirmar" }));
        const msg = el("p", { textContent: "Digite os números na mesma ordem." });
        msg.setAttribute("role", "status");
        form.onsubmit = e => {
          e.preventDefault();
          const typed = field.value.replace(/\D/g, "");
          if (!running || !typed) return;
          tries++;
          const ok = typed === seq;
          if (ok) { right++; best = Math.max(best, size); size++; } else size = Math.max(3, size - 1);
          msg.textContent = ok ? "Certo!" : "Não foi dessa vez. A sequência era " + seq + ".";
          form.remove();
          wait = setTimeout(round, 1600);
        };
        stage.replaceChildren(msg, form);
        field.focus({ preventScroll: true });
      }, 1000 + size * 500);
    };
    round();
    return { end() { clearTimeout(wait); return [table([["Maior sequência certa", best + " números"], ["Acertos", right + " de " + tries]])]; } };
  }

  /* 7. Lousa livre */
  function lousa(stage) {
    let strokes = [], now = null, eraser = false, guides = true;
    const cv = el("canvas", { className: "lousa" });
    cv.setAttribute("aria-label", "Lousa para desenhar com o dedo ou o mouse");
    const g = cv.getContext("2d");
    const button = (text, fn) => el("button", { type: "button", className: "btn alt", textContent: text, onclick: fn });
    const chalk = button("Giz", () => mode(false)), rubber = button("Apagador", () => mode(true));
    const mode = v => { eraser = v; chalk.setAttribute("aria-pressed", !v); rubber.setAttribute("aria-pressed", v); };
    const lines = button("Linhas guia", () => { guides = !guides; lines.setAttribute("aria-pressed", guides); draw(); });
    lines.setAttribute("aria-pressed", true);
    mode(false);
    const paint = s => {
      const w = cv.clientWidth;
      g.strokeStyle = s.eraser ? "#25302c" : "#f4f4ef";
      g.lineWidth = s.eraser ? 26 : 3;
      g.beginPath();
      s.p.forEach(([x, y], i) => (i ? g.lineTo(x * w, y) : g.moveTo(x * w, y)));
      if (s.p.length === 1) g.lineTo(s.p[0][0] * w + 0.1, s.p[0][1]);
      g.stroke();
    };
    const draw = () => {
      const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      cv.width = w * r;
      cv.height = h * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      g.lineCap = g.lineJoin = "round";
      strokes.forEach(paint);
      if (guides) {
        g.globalCompositeOperation = "destination-over";
        g.fillStyle = "#55665f";
        for (let y = 48; y < h; y += 48) g.fillRect(0, y, w, 1);
      }
      g.globalCompositeOperation = "source-over";
    };
    const point = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, e.clientY - b.top]; };
    cv.onpointerdown = e => { if (!e.isPrimary) return; cv.setPointerCapture(e.pointerId); now = { eraser, p: [point(e)] }; strokes.push(now); paint(now); };
    cv.onpointermove = e => { if (!now || !e.isPrimary) return; now.p.push(point(e)); paint({ eraser: now.eraser, p: now.p.slice(-2) }); };
    cv.onpointerup = cv.onpointercancel = () => { if (now) { now = null; draw(); } };
    stage.append(el("div", { className: "row tools" }, chalk, rubber, lines, button("Desfazer", () => { strokes.pop(); draw(); }), button("Limpar", () => { strokes = []; draw(); })), cv);
    new ResizeObserver(draw).observe(cv);
    return { end() { return []; } };
  }

  const TESTS = {
    pares: { name: "Jogo da memória", help: "Toque em Iniciar, vire duas cartas por vez e encontre todos os pares antes do tempo acabar.", run: pares },
    nums: { name: "Memória de números", help: "Uma sequência aparece por alguns segundos. Depois que sumir, digite os números na ordem. A cada acerto ela aumenta.", run: nums },
    lousa: { name: "Lousa de treino", help: "Pratique seus palitinhos livremente com o dedo ou o mouse. Se quiser contar o tempo, toque em Iniciar.", run: lousa, free: true },
    palo: { name: "Traços (formato palográfico)", help: "Faça traços verticais, de cima para baixo, no mesmo ritmo e tamanho, da esquerda para a direita. O tempo é dividido em 5 intervalos e um traço horizontal marca cada troca. No computador, use o mouse ou a barra de espaço. Para treinar no papel, use só o cronômetro.", run: palo },
    mem: { name: "Memória de figuras", help: "Você tem até 30 segundos para memorizar 10 figuras. Depois, encontre-as entre 20. Toque em Encerrar para ver o resultado.", run: mem },
    aten: { name: "Atenção concentrada", help: "Marque todas as figuras iguais aos dois modelos, linha por linha. Toque em Encerrar quando terminar.", run: aten },
    logi: { name: "Sequências lógicas", help: "Descubra a regra e escolha o próximo número. Responda quantas conseguir antes do tempo acabar.", run: logi }
  };

  function pick(id) {
    if (running) finish(false);
    current = id;
    $$(".picker button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === id));
    $("#tname").textContent = TESTS[id].name;
    $("#thelp").textContent = TESTS[id].help;
    $("#stage").replaceChildren();
    $("#start").textContent = "Iniciar";
    $("#clock").textContent = fmt(chosen());
    if (TESTS[id].free) game = TESTS[id].run($("#stage"));
  }
  $$(".picker button").forEach(b => (b.onclick = () => pick(b.dataset.t)));
  pick("palo");
  addEventListener("hashchange", route);
  route();
})();

/* =========================================================
   PARTE C — CONSTELAÇÃO INTERATIVA (#rede-estrelas)
   ========================================================= */
(() => {
  const cv = document.getElementById("rede-estrelas");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = cv.getContext("2d");
  const parent = cv.parentElement;
  let w = 0, h = 0, pts = [];
  const mouse = { x: -999, y: -999 };

  const resize = () => {
    const r = Math.min(devicePixelRatio || 1, 2);
    w = parent.clientWidth || innerWidth;
    h = parent.clientHeight || Math.round(innerHeight * 0.75);
    if (!w || !h) return;
    cv.width = w * r;
    cv.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    const total = Math.min(72, Math.max(28, Math.floor((w * h) / 15000)));
    pts = Array.from({ length: total }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.36
    }));
  };

  const loop = () => {
    requestAnimationFrame(loop);
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    for (const p of pts) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 140 && dist > 0) {
        p.x += (dx / dist) * (1 - dist / 140) * 1.9;
        p.y += (dy / dist) * (1 - dist / 140) * 1.9;
      }

      ctx.fillStyle = "rgba(255, 240, 205, 0.9)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineWidth = 1.1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 125) {
          ctx.strokeStyle = `rgba(225, 195, 255, ${(1 - d / 125) * 0.48})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
      const mp = Math.hypot(pts[i].x - mouse.x, pts[i].y - mouse.y);
      if (mp < 140) {
        ctx.strokeStyle = `rgba(255, 232, 196, ${(1 - mp / 140) * 0.65})`;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
  };

  const updatePointer = e => {
    const rect = parent.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  };

  parent.addEventListener("pointermove", updatePointer, { passive: true });
  parent.addEventListener("pointerdown", updatePointer, { passive: true });
  parent.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resize).observe(parent);
  }
  resize();
  loop();
})();
