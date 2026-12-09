/* Mesa pra Três — decorações de datas festivas.
   Liga sozinho pela data. Para ver uma prévia: ?festa=natal | reveillon | carnaval | pascoa | junina | aniversario (&quem=Nome) | casamento. */
(function () {
  const G = '#c9a96e', G2 = '#e6cf9f', B = '#8a6a3b';
  const ANIVERSARIOS = { '05-27': 'Marco', '09-09': 'Moema', '06-19': 'Alice' };
  const CASAMENTO = { dia: '02-18', ano: 2006 };
  const params = new URLSearchParams(location.search);

  function pascoa(ano) {              // domingo de Páscoa (algoritmo de Meeus)
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(ano, mes - 1, dia);
  }
  const dias = (a, b) => Math.round((a - b) / 864e5);
  function porData(d) {
    const m = d.getMonth() + 1, dia = d.getDate(), chave = String(m).padStart(2, '0') + '-' + String(dia).padStart(2, '0');
    if (chave === CASAMENTO.dia) return { festa: 'casamento', anos: d.getFullYear() - CASAMENTO.ano };
    if (ANIVERSARIOS[chave]) return { festa: 'aniversario', quem: ANIVERSARIOS[chave] };
    if (m === 12 && dia <= 26) return { festa: 'natal' };
    if ((m === 12 && dia >= 27) || (m === 1 && dia <= 2)) return { festa: 'reveillon' };
    const hoje = new Date(d.getFullYear(), d.getMonth(), d.getDate()), p = pascoa(d.getFullYear()), x = dias(hoje, p);
    if (x >= -51 && x <= -46) return { festa: 'carnaval' };
    if (x >= -7 && x <= 0) return { festa: 'pascoa' };
    if (m === 6) return { festa: 'junina' };
    return null;
  }
  const escolha = params.get('festa') ? { festa: params.get('festa'), quem: params.get('quem') || 'Moema', anos: new Date().getFullYear() - CASAMENTO.ano } : porData(new Date());
  if (!escolha) return;
  const F = escolha.festa;
  window.FESTA = escolha;
  document.documentElement.classList.add('festa', 'festa-' + F);

  const css = `
  .festa-flake{position:absolute;top:-12px;width:5px;height:5px;border-radius:50%;background:${G2};opacity:.8;animation:festaCai linear infinite;pointer-events:none}
  @keyframes festaCai{to{transform:translateY(110vh) translateX(30px)}}
  .festa-conf{position:absolute;top:-14px;width:6px;height:10px;opacity:.85;animation:festaCai linear infinite;pointer-events:none}
  .festa-svg{position:absolute;pointer-events:none;overflow:visible}
  .festa-svg *{fill:none;stroke:${G};stroke-linecap:round;stroke-linejoin:round}
  .festa-pop{opacity:0;animation:festaPop 1.4s ease-out infinite}
  @keyframes festaPop{0%{opacity:0;transform:scale(.2)}30%{opacity:1}100%{opacity:0;transform:scale(1.1)}}
  .festa-sobe{animation:festaSobe 3s ease-in-out infinite alternate}
  @keyframes festaSobeTela{to{transform:translateY(-110vh) translateX(-20px)}}
  @keyframes festaSobe{from{transform:translateY(6px)}to{transform:translateY(-6px)}}
  .festa-chama{transform-origin:100px 190px;animation:festaChama .5s ease-in-out infinite alternate}
  @keyframes festaChama{from{transform:scaleY(.92)}to{transform:scaleY(1.06)}}
  .festa-topo{position:absolute;pointer-events:none}
  html.festa-pascoa .r-card{position:relative;overflow:visible}
  html.festa-pascoa .card .r-card::before{display:none}
  html.festa-pascoa .r-card::before{content:'';position:absolute;top:-17px;right:96px;width:26px;height:20px;background:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 20'><g fill='none' stroke='${G}' stroke-width='1.4' stroke-linecap='round'><path d='M8 20C5 12 5 3 8 1c3 2 3 11 2 19'/><path d='M16 20c-1-8-1-17 2-19 3 2 3 11 0 19'/></g></svg>`)}") no-repeat center/contain}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = (w, h, vb, html, style) => { const s = document.createElementNS(svgNS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', 'festa-svg'); s.setAttribute('width', w); s.setAttribute('height', h); s.style.cssText = style || ''; s.innerHTML = html; s.querySelectorAll('[fill],[stroke],[stroke-width]').forEach(e => ['fill','stroke','stroke-width'].forEach(a => { if (e.hasAttribute(a)) e.style.setProperty(a, e.getAttribute(a)); })); return s; };

  /* ---------- Abertura ---------- */
  const sp = document.getElementById('splash');
  if (sp) {
    const logo = sp.querySelector('.sp-logo'), tres = sp.querySelector('.sp-3'), sub = sp.querySelector('.sp-sub');
    const add = html => { const g = document.createElementNS(svgNS, 'g'); g.innerHTML = html; g.querySelectorAll('[fill],[stroke],[stroke-width]').forEach(e => ['fill','stroke','stroke-width'].forEach(a => { if (e.hasAttribute(a)) e.style.setProperty(a, e.getAttribute(a)); })); logo.appendChild(g); return g; };
    const chuva = (cls, n, cores) => { for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = cls; e.style.left = Math.random() * 100 + '%'; e.style.animationDuration = 3 + Math.random() * 4 + 's'; e.style.animationDelay = -Math.random() * 6 + 's'; if (cores) { e.style.background = cores[i % cores.length]; e.style.transform = `rotate(${Math.random() * 180}deg)`; } sp.appendChild(e); } };
    if (F === 'natal') {
      chuva('festa-flake', 45);
      add(`<defs><linearGradient id="fgGorro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2c48a"/><stop offset=".55" stop-color="${G}"/><stop offset="1" stop-color="${B}"/></linearGradient></defs>
      <g style="opacity:0;animation:spUp .6s ease-out 1.3s forwards"><g transform="translate(-3 -8) rotate(-12 100 82) translate(100 82) scale(.88) translate(-100 -82)">
        <path d="M86 80C87 62 93 46 105 38C113 33 123 35 129 42C134 48 137 57 139 68C136 62 131 54 125 53C120 54 118 66 119 80Z" fill="url(#fgGorro)" stroke="none"/>
        <path d="M106 43C114 38 123 40 128 47" stroke="#f1e2c2" stroke-width="1.2" fill="none" opacity=".55"/>
        <path d="M97 78C97 64 101 52 108 45" stroke="#6e5530" stroke-width="1" fill="none" opacity=".5"/>
        <path d="M80 80q2-5 7-4q3-4 7-2q3-3 7-1q4-3 8 0q4-2 7 1q5-2 7 3q4 3 1 7q-1 5-6 4q-4 3-8 0q-3 3-7 0q-4 3-7 0q-4 3-7 0q-5 2-7-2q-4-3-2-6z" fill="#f4ead6" stroke="#c9a96e" stroke-width=".8"/>
        <circle cx="139" cy="71" r="6.5" fill="#f4ead6" stroke="#c9a96e" stroke-width=".8"/>
        <path d="M136 69l1.5 1.5M140 68l-.5 2M141 73l-1.5-1" stroke="#c9a96e" stroke-width=".7" fill="none" opacity=".7"/>
      </g></g>`);
      sub.textContent = 'Feliz Natal à mesa';
    }
    if (F === 'reveillon') {
      tres.style.display = 'none';
      add(`<g style="opacity:0;animation:spUp .6s ease-out .9s forwards" stroke="${G}" stroke-width="2" fill="none">
        <g transform="rotate(-14 88 100)"><path d="M80 70h16l-2 28a6 6 0 0 1-12 0z"/><path d="M88 104v22M81 126h14"/><path d="M82 84h12" stroke-width="1" opacity=".6"/></g>
        <g transform="rotate(14 112 100)"><path d="M104 70h16l-2 28a6 6 0 0 1-12 0z"/><path d="M112 104v22M105 126h14"/><path d="M106 84h12" stroke-width="1" opacity=".6"/></g>
        <path d="M100 60v-8M93 62l-4-6M107 62l4-6" stroke="${G2}"/></g>`);
      const fogo = (x, y, s, d) => { const raios = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${50 + Math.cos(a) * 14} ${50 + Math.sin(a) * 14}L${50 + Math.cos(a) * 40} ${50 + Math.sin(a) * 40}"/>`; }).join(''); const e = svg(s, s, '0 0 100 100', `<g class="festa-pop" style="animation-delay:${d}s;transform-origin:50px 50px" stroke-width="2.4">${raios}</g>`, `left:${x};top:${y}`); sp.appendChild(e); };
      fogo('8%', '10%', 120, 0); fogo('62%', '6%', 140, .5); fogo('70%', '62%', 100, .9); fogo('4%', '66%', 90, 1.2);
      sub.textContent = 'Boas mesas em 2027!';
    }
    if (F === 'carnaval') {
      chuva('festa-conf', 60, [G, G2, B, '#f1e6cf']);
      add(`<g style="opacity:0;animation:spUp .6s ease-out 1.3s forwards"><path d="M72 92q28-14 56 0q-2 14-14 14q-8 0-14-7q-6 7-14 7q-12 0-14-14z" fill="${G}" stroke="none" opacity=".92"/>
        <ellipse cx="88" cy="96" rx="6" ry="3.6" fill="#111110"/><ellipse cx="112" cy="96" rx="6" ry="3.6" fill="#111110"/>
        <path d="M128 92q14-10 20-28M131 90q18-4 24-18" stroke="${G2}" stroke-width="1.5" fill="none"/></g>`);
      sub.textContent = 'Bom Carnaval!';
    }
    if (F === 'pascoa') {
      tres.style.display = 'none';
      add(`<g style="opacity:0;animation:spUp .6s ease-out .9s forwards" fill="none" stroke="${G}" stroke-width="2"><path d="M100 72c13 0 22 20 22 33a22 22 0 0 1-44 0c0-13 9-33 22-33z"/>
        <path d="M80 100l7-6 7 6 6-6 6 6 7-6 7 6" stroke-width="1.6"/><path d="M80 112l7-5 7 5 6-5 6 5 7-5 7 5" stroke-width="1" opacity=".6"/></g>`);
      sub.textContent = 'Feliz Páscoa';
    }
    if (F === 'junina') {
      const band = Array.from({ length: 9 }, (_, i) => `<path d="M${10 + i * 20} ${14 + Math.sin(i / 8 * Math.PI) * 10}l9 16 9-16z" fill="${[G, B, G2][i % 3]}" stroke="none"/>`).join('');
      sp.prepend(svg('100%', 60, '0 0 200 40', `<path d="M0 12Q100 34 200 12" stroke-width="1"/>${band}`, 'left:0;top:6%'));
      add(`<g class="festa-chama" style="opacity:0;animation:spUp .6s ease-out 1.2s forwards, festaChama .5s ease-in-out 1.8s infinite alternate">
        <path d="M100 196c-12 0-16-10-10-20 2 6 6 6 6 0 0-8 8-12 8-20 6 8 10 14 10 24s-4 16-14 16z" fill="${G}" stroke="none" opacity=".9"/>
        <path d="M84 200l32-8M84 192l32 8" stroke="${B}" stroke-width="4" stroke-linecap="round"/></g>`);
      sub.textContent = 'Arraiá da família';
    }
    if (F === 'casamento') {
      tres.style.display = 'none';
      for (let i = 0; i < 14; i++) { const e = svg(14, 13, '0 0 14 13', `<path d="M7 12C2 8 0 6 0 3.5A3.5 3.5 0 0 1 7 2a3.5 3.5 0 0 1 7 1.5C14 6 12 8 7 12z" fill="${[G, G2, B][i % 3]}" stroke="none"/>`, `left:${Math.random() * 100}%;bottom:-20px;opacity:.75;animation:festaSobeTela ${5 + Math.random() * 4}s linear ${-Math.random() * 8}s infinite`); sp.appendChild(e); }
      add(`<g style="opacity:0;animation:spUp .6s ease-out .9s forwards" fill="none" stroke="${G}" stroke-width="2.6">
        <circle cx="91" cy="104" r="15"/><circle cx="109" cy="104" r="15" stroke="${G2}"/>
        <path d="M86 86l5-6 5 6-5 4z" stroke-width="1.4" fill="${G2}"/></g>`);
      sub.textContent = escolha.anos + ' anos de casamento';
    }
    if (F === 'aniversario') {
      const balao = (x, d, c) => `<g class="festa-sobe" style="animation-delay:${d}s"><ellipse cx="${x}" cy="40" rx="13" ry="16" fill="${c}" stroke="none" opacity=".9"/><path d="M${x} 56q-4 14 3 26" stroke="${G}" stroke-width="1" fill="none"/></g>`;
      add(`<g style="opacity:0;animation:spUp .6s ease-out 1.2s forwards">${balao(28, 0, G)}${balao(176, .6, B)}${balao(158, 1.1, G2)}</g>`);
      sub.textContent = 'Feliz aniversário, ' + escolha.quem + '!';
    }
  }

  /* ---------- Topo do app e textos ---------- */
  function topo() {
    if (F === 'aniversario' || F === 'casamento') { const b = document.getElementById('btnSorteio'); if (b && !b.dataset.festa) { b.dataset.festa = 1; b.lastChild.textContent = 'Onde comemorar hoje?'; } }
    const h = document.querySelector('header'); if (!h || h.querySelector('.festa-topo')) return;
    let el = null;
    if (F === 'natal') el = svg(42, 42, '0 0 64 64', `<path d="M14.5 25C16 14.5 23.5 7.5 33 6.2C41 5.2 48 8 51.6 13.5C54.2 17.5 55.6 22.5 56.4 28.4" stroke-width="1.6"/><path d="M27 22.5C31 16 37 11.5 44 11" stroke-width="1" opacity=".55"/><path d="M38 21.4C41 17.6 45 15 49.4 15.4" stroke-width="1" opacity=".55"/><circle cx="56.6" cy="31.6" r="3.4" stroke-width="1.4"/><path d="M55.2 30.5l.7.7M57.6 30.1l-.3.9M57.5 32.9l-.8-.4" stroke-width=".8" opacity=".7"/><path d="M11.5 25.5C11 28.5 12.5 31 15 30.5C17 32 19.5 31.5 21 30C23.5 31.5 26.5 31 28 29.5C30.5 31 33.5 31 35.5 29.5C37.5 31 40.5 31.5 42.5 30C44.5 31.5 47.5 31.5 49 30C51.5 30.5 53 28.5 52.5 25.5C46 22.5 39 21.5 32 21.5C25 21.5 18 22.5 11.5 25.5Z" stroke-width="1.4"/><path d="M16 31.5C15.5 34.5 15.5 36.5 16.5 38.5M48 31.5C48.5 34.5 48.5 36.5 47.5 38.5" stroke-width="1.2"/><path d="M22.5 33.2C24.2 32 26.4 32 28 33.2M36 33.2C37.6 32 39.8 32 41.5 33.2" stroke-width="1.3"/><path d="M23.6 36.4C24.6 35.4 26.2 35.4 27.2 36.4M36.8 36.4C37.8 35.4 39.4 35.4 40.4 36.4" stroke-width="1.3"/><circle cx="21.5" cy="40" r="2.2" stroke-width=".9" opacity=".6"/><circle cx="42.5" cy="40" r="2.2" stroke-width=".9" opacity=".6"/><path d="M29.4 40.2C29.4 38 34.6 38 34.6 40.2C34.6 42.2 29.4 42.2 29.4 40.2Z" stroke-width="1.3"/><path d="M32 42.6C29 41.4 25.5 41.6 23 43.6C21.5 44.8 20.6 46.6 19.2 46.4C20.4 48.4 23.4 48.6 26 47.4C28.4 46.2 30.4 44.8 32 42.6Z" stroke-width="1.3"/><path d="M32 42.6C35 41.4 38.5 41.6 41 43.6C42.5 44.8 43.4 46.6 44.8 46.4C43.6 48.4 40.6 48.6 38 47.4C35.6 46.2 33.6 44.8 32 42.6Z" stroke-width="1.3"/><path d="M30 48.4C31.2 49.4 32.8 49.4 34 48.4" stroke-width="1.1"/><path d="M16.5 38.5C14 42 14.5 46.5 17 49.5C17.5 53 20.5 56 24 56.5C26 59.5 29 61 32 61C35 61 38 59.5 40 56.5C43.5 56 46.5 53 47 49.5C49.5 46.5 50 42 47.5 38.5" stroke-width="1.5"/><path d="M19.5 47.5c1 1.6 2.6 2.4 4.2 2.2M22.5 53c1.6 1 3.4 1.2 5 .6M29.5 56.6c1.6.6 3.4.6 5 0M36.5 53.6c1.6.6 3.4.4 5-.6M40.3 49.7c1.6.2 3.2-.6 4.2-2.2M27 51.5c1.4.8 3 .9 4.4.3M32.6 51.8c1.4.6 3 .5 4.4-.3" stroke-width=".9" opacity=".65"/>`, 'right:56px;top:calc(env(safe-area-inset-top) + 6px)');
    if (F === 'reveillon') el = svg(60, 40, '0 0 60 40', `<path d="M10 20h8M14 16v8M40 8h6M43 5v6M48 28h8M52 24v8" stroke-width="1.4"/><circle cx="30" cy="24" r="1.6" fill="${G2}" stroke="none"/>`, 'right:56px;top:calc(env(safe-area-inset-top) + 8px)');
    if (F === 'carnaval') el = svg('100%', 12, '0 0 200 20', `<path d="M0 6q10 10 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke-width="1.2"/><path d="M0 14q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="${B}" stroke-width="1"/>`, 'left:0;top:calc(env(safe-area-inset-top) - 2px);opacity:.85');
    if (F === 'pascoa') el = svg(54, 34, '0 0 54 34', `<path d="M14 6c6 0 10 10 10 16a10 10 0 0 1-20 0c0-6 4-16 10-16z" fill="${G}" stroke="none" opacity=".85"/><path d="M38 10c5 0 8 8 8 13a8 8 0 0 1-16 0c0-5 3-13 8-13z" stroke-width="1.4"/><path d="M31 22l4-3 3 3 4-3 4 3" stroke-width="1"/>`, 'right:60px;top:calc(env(safe-area-inset-top) + 10px)');
    if (F === 'junina') { const band = Array.from({ length: 14 }, (_, i) => `<path d="M${4 + i * 14} ${6 + Math.sin(i / 13 * Math.PI) * 6}l6 10 6-10z" fill="${[G, B, G2][i % 3]}" stroke="none"/>`).join(''); el = svg('100%', 16, '0 0 200 24', `<path d="M0 6Q100 20 200 6" stroke-width=".8"/>${band}`, 'left:0;top:calc(env(safe-area-inset-top) - 2px);opacity:.85'); }
    if (F === 'aniversario') el = svg(50, 40, '0 0 50 40', `<ellipse cx="16" cy="14" rx="9" ry="11" fill="${G}" stroke="none"/><ellipse cx="34" cy="12" rx="8" ry="10" fill="${B}" stroke="none"/><path d="M16 25q-2 8 2 14M34 22q2 8-2 16" stroke-width="1"/>`, 'right:60px;top:calc(env(safe-area-inset-top) + 8px)');
    if (F === 'casamento') el = svg(50, 34, '0 0 50 34', `<circle cx="19" cy="18" r="10" stroke-width="1.8"/><circle cx="31" cy="18" r="10" stroke="${G2}" stroke-width="1.8"/>`, 'right:60px;top:calc(env(safe-area-inset-top) + 10px)');
    if (el) { el.classList.add('festa-topo'); h.appendChild(el); }
  }
  const obs = () => { topo(); new MutationObserver(topo).observe(document.getElementById('main') || document.body, { childList: true }); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', obs) : obs();
})();
