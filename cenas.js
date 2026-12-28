// Movimento dos padeiros. Cada cena é uma função do tempo que diz onde estão as mãos, o corpo e os objetos.
// O braço é resolvido em três dimensões (a mão trabalha à frente do corpo) e só depois achatado na tela:
// por isso ele encurta quando vem para a frente, e o cotovelo nunca troca de lado.
{
  const GRAU = Math.PI / 180;
  const mistura = (a, b, k) => a + (b - a) * k;
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));
  // Curva por marcos [tempo, valor]. Só para onde o movimento inverte ou descansa;
  // nos marcos de passagem a velocidade continua, sem freadas no meio do gesto.
  const curva = (t, ...m) => {
    const n = m.length - 1;
    if (t <= m[0][0]) return m[0][1];
    if (t >= m[n][0]) return m[n][1];
    let i = 0;
    while (t > m[i + 1][0]) i++;
    const passo = (k) => m[k + 1][0] - m[k][0], rampa = (k) => (m[k + 1][1] - m[k][1]) / passo(k);
    const veloc = (k) => {
      if (k === 0 || k === n) return 0;
      const a = rampa(k - 1), b = rampa(k);
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    };
    const h = passo(i), u = (t - m[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * m[i][1] + (u3 - 2 * u2 + u) * h * veloc(i)
      + (3 * u2 - 2 * u3) * m[i + 1][1] + (u3 - u2) * h * veloc(i + 1);
  };
  // sai de a já com a velocidade v e chega parado em b
  const embala = (t, t0, t1, a, b, v) => {
    const h = t1 - t0, u = limita((t - t0) / h, 0, 1), u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * v + (3 * u2 - 2 * u3) * b;
  };
  const mola = (s, freq, freia) => (s > 0 ? Math.sin(s * freq) * Math.exp(-s * freia) : 0);
  const osso = (l, a, b) => `M0 ${-a}A${a} ${a} 0 0 0 0 ${a}L${l} ${b}A${b} ${b} 0 0 0 ${l} ${-b}Z`;
  const ANTES = 0.09, DEPOIS = 0.07; // o corpo sai antes da mão, a cabeça chega depois

  const boneco = (svg, cx) => {
    const um = (s) => svg.querySelector(s);
    const poe = (el, v) => el.setAttribute('transform', v);
    const corpo = um('.corpo'), cabeca = um('.cabeca');
    const bracos = Object.fromEntries(['esq', 'dir'].map((lado) => {
      const g = um(`.braco.${lado}`), p = (c) => g.querySelector(`.${c}`);
      const parte = (n) => ({ fora: p(`${n}-fora`), dentro: p(`${n}-dentro`), talhos: p(`${n}-talhos`) });
      return [lado, { sup: parte('sup'), inf: parte('inf'), junta: p('junta'), cotovelo: p('cotovelo'), mao: um(`.mao.${lado}`), l: g.dataset.l.split(',').map(Number) }];
    }));
    const desenha = (o, x, y, ang, tela, real, a, b) => {
      const onde = `translate(${x} ${y}) rotate(${ang})`;
      o.fora.setAttribute('d', osso(tela, a + 5, b + 5)); poe(o.fora, onde);
      o.dentro.setAttribute('d', osso(tela, a, b)); poe(o.dentro, onde);
      poe(o.talhos, `${onde} scale(${tela / real} 1)`);
    };
    let base = '', postura = { dx: 0, dy: 0, giro: 0 };
    return {
      um, poe, todos: (s) => [...svg.querySelectorAll(s)],
      corpo(dx, dy, giro) {
        postura = { dx, dy, giro };
        base = `translate(${dx} ${dy}) rotate(${giro} ${cx} 640)`;
        poe(corpo, base);
      },
      // debruca: 0 em pé, 1 bem inclinado sobre a mesa (a cabeça desce e cresce um pouco)
      cabeca(olha, debruca = 0) {
        poe(cabeca, `${base} translate(${olha * 0.5} ${debruca * 12}) rotate(${olha - postura.giro * 0.6} ${cx} 226) translate(${cx} 226) scale(${1 + debruca * 0.035}) translate(${-cx} -226)`);
      },
      // x, y: punho na tela. estica: quanto do braço está esticado (0 a 1). polo: para onde o cotovelo aponta [fora, baixo, frente]
      braco(lado, x, y, giroMao, estica, polo) {
        const b = bracos[lado], s = lado === 'esq' ? -1 : 1, [l1, l2] = b.l, L = l1 + l2;
        const a = postura.giro * GRAU, rx = s * 98, ry = 298 - 640;
        const ox = cx + postura.dx + rx * Math.cos(a) - ry * Math.sin(a);
        const oy = 640 + postura.dy + rx * Math.sin(a) + ry * Math.cos(a);
        let dx = x - ox, dy = y - oy;
        const longe = Math.hypot(dx, dy), k = Math.min(1, (L * 0.965) / longe);
        dx *= k; dy *= k;
        const plano = longe * k;
        const d = Math.min(L * 0.995, ((estica * L) ** 8 + (plano * 1.03) ** 8) ** 0.125);
        const u = [dx / d, dy / d, Math.sqrt(Math.max(0, d * d - plano * plano)) / d];
        const p = [s * polo[0], polo[1], polo[2]], pu = p[0] * u[0] + p[1] * u[1] + p[2] * u[2];
        const q = p.map((v, i) => v - pu * u[i]), nq = Math.hypot(...q);
        const ao = (l1 * l1 + d * d - l2 * l2) / (2 * d), fora = Math.sqrt(Math.max(0, l1 * l1 - ao * ao)) / nq;
        const ex = ox + u[0] * ao + q[0] * fora, ey = oy + u[1] * ao + q[1] * fora;
        const px = ox + dx, py = oy + dy;
        const t1 = Math.hypot(ex - ox, ey - oy), t2 = Math.hypot(px - ex, py - ey);
        const a1 = Math.atan2(ey - oy, ex - ox) / GRAU, a2 = Math.atan2(py - ey, px - ex) / GRAU;
        desenha(b.sup, ox, oy, a1, t1, l1, 33, 28);
        desenha(b.inf, ex, ey, a2, t2, l2, 28, 21);
        poe(b.junta, base);
        const volta = Math.min(15, t1 / 2) / (t1 || 1);
        b.cotovelo.setAttribute('d', `M${ex} ${ey}L${ex + (ox - ex) * volta} ${ey + (oy - ey) * volta}`);
        poe(b.mao, `translate(${px} ${py}) rotate(${giroMao})`);
      },
    };
  };
  const respira = (t) => Math.sin(t * 1.9) * 1.4;

  const cenas = {
    // O peso do corpo desce pelos braços; a massa cede junto com a mão e volta devagar, sozinha.
    sovar(svg) {
      const b = boneco(svg, 400), massa = b.um('.massa'), riscos = b.um('.riscos'), po = b.um('.po'), T = 2.1;
      const fase = (t) => { const v = t / T, n = Math.floor(v); return [v - n, n % 2 ? 1 : -1]; };
      const forca = (c) => curva(c, [0, 0], [0.13, 0.5], [0.3, 1], [0.42, 1], [0.6, 0], [1, 0]);
      const lado = (c) => curva(c, [0, 0], [0.3, 1], [0.44, 1], [0.9, 0], [1, 0]);
      return (t) => {
        const [c, s] = fase(t), [ca, sa] = fase(t + ANTES), [cd, sd] = fase(t - DEPOIS + T * 2);
        const cede = curva(c, [0, 0.1], [0.13, 0.55], [0.3, 1], [0.44, 1], [0.62, 0.5], [0.8, 0.22], [1, 0.1]) + 0.07 * mola((c - 0.5) * T, 15, 5);
        const y = 556, w = 152 + cede * 42, h = 112 - cede * 44, topo = y - h, m = 400 + s * lado(c) * 13;
        const solta = curva(c, [0.42, 0], [0.62, 26], [0.8, 20], [1, 0]);
        const cova = curva(c, [0, 2], [0.13, 11], [0.3, 19], [0.44, 19], [0.7, 6], [1, 2]);
        massa.setAttribute('d', `M${m - w} ${y}C${m - w - 18} ${y - h * 0.5} ${m - w * 0.8} ${topo + 6} ${m - 104} ${topo + 1}Q${m - 62} ${topo + cova * 1.7} ${m} ${topo + cova * 0.35 - 5}Q${m + 62} ${topo + cova * 1.7} ${m + 104} ${topo + 1}C${m + w * 0.8} ${topo + 6} ${m + w + 18} ${y - h * 0.5} ${m + w} ${y}Q${m} ${y + 26} ${m - w} ${y}Z`);
        b.poe(riscos, `translate(${m} ${y}) scale(${w / 160} ${h / 104})`);
        const fa = forca(ca), fd = forca(cd);
        b.corpo(sa * lado(ca) * 9, fa * 27 + respira(t), sa * lado(ca) * 1.6);
        b.cabeca(sd * lado(cd) * 4 + Math.sin(t * 0.7) * 1.4, fd);
        for (const l of [-1, 1]) {
          const f = 1 - (l === s ? 0 : 0.35) * lado(c); // uma das mãos sempre faz mais força
          b.braco(l < 0 ? 'esq' : 'dir', m + l * (72 + cede * 7 - solta * 0.35), topo - 36 + cova * f - solta, -l * -(24 - forca(c) * 10 + solta * 0.35), 0.84 + forca(c) * 0.09, [1, -0.1, -0.5]);
        }
        const p = curva(c, [0.24, 0], [0.4, 0.7], [0.62, 1]);
        po.setAttribute('opacity', p > 0 && p < 1 ? 1 - p : 0);
        b.poe(po, `translate(${-400 * p * 0.16} ${-Math.sin(p * Math.PI * 0.75) * 24}) scale(${1 + p * 0.16} 1)`);
      };
    },

    // Empurra com peso, volta leve. A massa estica debaixo do rolo e, elástica, encolhe um pouco na volta.
    abrir(svg) {
      const b = boneco(svg, 400), rolo = b.um('.rolo'), estica = b.um('.estica'), sombra = b.um('.sombra'), veios = b.todos('.veio');
      const P = 2.1, volta = (t) => (((t / P) % 1) + 1) % 1;
      const vai = (t) => curva(volta(t), [0, 0], [0.3, 0.45], [0.58, 1], [1, 0]);
      const tomba = (t) => Math.sin((t / P) * Math.PI);
      return (t) => {
        const v = vai(t), y = 462 + v * 78, escala = 0.95 + v * 0.1, giro = tomba(t) * 1.5;
        const k = curva(volta(t), [0, 0.45], [0.06, 0.45], [0.6, 0.95], [1, 0.45]);
        b.poe(estica, `translate(400 ${470 - k * 8}) scale(${0.8 + k * 0.27} ${0.7 + k * 0.36})`);
        b.poe(sombra, `translate(400 ${y + 35}) scale(${escala} 1)`);
        b.poe(rolo, `translate(400 ${y}) rotate(${giro}) scale(${escala})`);
        veios.forEach((e, i) => {
          const a = (i / veios.length) * 2 * Math.PI - y / 33, frente = Math.cos(a);
          e.setAttribute('opacity', frente > 0.12 ? 1 : 0);
          b.poe(e, `translate(0 ${Math.sin(a) * 30}) scale(1 ${Math.max(0.1, frente)})`);
        });
        const va = vai(t + ANTES), ta = tomba(t + ANTES);
        b.corpo(ta * 4, va * 34 + respira(t), ta * 0.8);
        b.cabeca(tomba(t - DEPOIS) * 1.6, vai(t - DEPOIS) * 1.1);
        for (const l of [-1, 1]) {
          const r = giro * GRAU, d = l * 158 * escala;
          b.braco(l < 0 ? 'esq' : 'dir', 400 + d * Math.cos(r), y + d * Math.sin(r) - 32, -l * (4 - v * 3), 0.86 + v * 0.08, [1, -0.05, -0.6]);
        }
      };
    },

    // O copo ganha velocidade, a massa freia; torce para soltar. A mão esquerda puxa a massa em dois arrastos.
    cortar(svg) {
      const b = boneco(svg, 400), tapete = b.um('.tapete'), sombra = b.um('.sombra'), furos = b.todos('.furo');
      const X = [392, 488, 584], P = 1.55, F = P * 3, T = F + 2.5, mod = (t) => ((t % T) + T) % T;
      const copoX = (t) => curva(mod(t), [0, X[0]], [P - 0.42, X[0]], [P + 0.12, X[1]], [2 * P - 0.42, X[1]], [2 * P + 0.12, X[2]], [F - 0.35, X[2]], [F + 1.3, X[0]], [T, X[0]]);
      const desce = (t) => { const c = mod(t); return c < F ? curva(c % P, [0.12, 0], [0.4, 0.72], [0.54, 1], [0.86, 1], [1.2, 0]) : 0; };
      const arma = (t) => { const c = mod(t); return c < F ? curva(c % P, [0, 0], [0.16, 1], [0.34, 0], [P, 0]) : 0; };
      const puxa = (t) => curva(mod(t), [F + 0.35, 0], [F + 1, 0.5], [F + 1.45, 0.5], [F + 2.1, 1]);
      const maoX = (t) => curva(mod(t), [F + 0.35, 262], [F + 1, 118], [F + 1.45, 262], [F + 2.1, 118], [T, 262]);
      const maoY = (t) => curva(mod(t), [F + 1, 0], [F + 1.22, 26], [F + 1.45, 0], [F + 2.1, 0], [F + 2.3, 26], [T, 0]);
      return (t) => {
        const c = mod(t), x = copoX(t), d = desce(t), u = c % P;
        const torce = c < F ? curva(u, [0.52, 0], [0.64, 1], [0.8, -1], [0.95, 0]) : 0;
        const y = 330 - arma(t) * 9 + d * 70;
        const ta = t + ANTES, xa = (copoX(ta) - 488) / 96, pa = (262 - maoX(ta)) / 144;
        b.corpo(xa * 15 - pa * 40, desce(ta) * 15 + pa * 12 + respira(t), xa * 1.4 - pa * 3);
        const td = t - DEPOIS, pd = (262 - maoX(td)) / 144;
        b.cabeca(((copoX(td) - 488) / 96) * 3.5 + 2 - pd * 9, 0.35 + desce(td) * 0.6);
        b.braco('dir', x + torce * 3, y, torce * 6, 0.84 + d * 0.06, [0.9, -0.55, -0.4]);
        b.poe(sombra, `translate(${x} 524) scale(${0.8 + d * 0.2})`);
        sombra.setAttribute('opacity', 0.12 + d * 0.3);
        b.braco('esq', maoX(t), 462 - maoY(t) + d * 2, 8 + pa * 14, 0.88, [1, 0.1, -0.5]);
        b.poe(tapete, `translate(${-288 * puxa(t)} 0)`);
        furos.forEach((e, k) => e.setAttribute('opacity', c > k * P + 0.52 ? 1 : 0));
      };
    },

    // Entra com a forma crua, tira a pá no tranco (a forma fica), espera dourar e busca de volta.
    assar(svg) {
      const b = boneco(svg, 200), pa = b.um('.pa'), forma = b.um('.forma'), bolachas = b.todos('.crua');
      const brasa = b.um('.nucleo'), calor = b.um('.calor'), T = 10, mod = (t) => ((t % T) + T) % T;
      const crua = [245, 238, 227], assada = [214, 150, 72];
      const vai = (t) => curva(mod(t), [0.35, 0], [0.55, -10], [1.1, 90], [1.75, 188], [2.05, 188], [2.55, 24], [3.1, 0], [5.2, 0], [5.8, 100], [6.4, 188], [6.75, 188], [7.3, 80], [7.9, 0]);
      const baixa = (t) => curva(mod(t), [8, 0], [8.8, 1], [9, 1], [9.8, 0]);
      const tranco = (t) => { const c = mod(t); return c > 1.95 && c < 3.2 ? curva(c, [1.95, 0], [2.25, 1], [3.2, 0]) : 0; };
      return (t) => {
        const c = mod(t), px = vai(t), ab = baixa(t), leva = px / 188;
        const cheia = c < 1.85 || (c > 6.55 && c < 8.9);
        const verga = cheia ? 1.1 * Math.sin(t * 9) * Math.min(1, Math.abs(vai(t + 0.05) - vai(t - 0.05)) / 12) : 0;
        const py = -Math.sin(Math.PI * limita(leva, 0, 1)) * 8 + ab * 124, pr = ab * 19 + verga;
        const onde = `translate(${px} ${py}) rotate(${pr} 200 420)`;
        b.poe(pa, onde);
        const dentro = c > 1.85 && c < 6.55;
        b.poe(forma, dentro ? 'translate(188 0)' : onde);
        const doura = c > 8.9 ? 0 : curva(c, [2.6, 0], [5.6, 1]);
        const cor = `rgb(${crua.map((v, i) => Math.round(mistura(v, assada[i], doura))).join()})`;
        bolachas.forEach((e) => { e.setAttribute('fill', cor); e.setAttribute('ry', 9 + doura * 3); });
        const ta = t + ANTES, la = vai(ta) / 188, aa = baixa(ta), td = t - DEPOIS;
        b.corpo(la * 92 - tranco(ta) * 12, Math.abs(la) * 14 + aa * 64 + respira(t), la * 6 - tranco(ta) * 2 + aa * 3);
        b.cabeca(4 + (vai(td) / 188) * 4 + baixa(td) * 7, (vai(td) / 188) * 0.5 + baixa(td));
        const r = pr * GRAU;
        const pega = (x) => [200 + px + (x - 200) * Math.cos(r) + 31 * Math.sin(r), 420 + py + (x - 200) * Math.sin(r) - 31 * Math.cos(r)];
        b.braco('esq', ...pega(136), pr * 0.9 - 4, 0.84 + leva * 0.05, [1, -0.5, -0.4]);
        b.braco('dir', ...pega(286), pr * 0.9 + 4, 0.86, [1, -0.5, -0.4]);
        brasa.setAttribute('opacity', 0.72 + 0.18 * Math.sin(t * 5.3) + 0.1 * Math.sin(t * 11.7));
        b.poe(calor, `translate(${Math.sin(t * 2.1) * 3} ${-6 - Math.sin(t * 3.3) * 6})`);
      };
    },

    // Pega na mesa, leva até a boca do saco e abre os dedos: a bolacha cai em queda livre, com a altura que tiver.
    // Cheio, as duas mãos fecham e empurram para a frente; a esquerda busca outro saco dobrado.
    embalar(svg) {
      const b = boneco(svg, 400), solta = b.um('.solta'), saco = b.um('.saco'), plastico = b.um('.plastico'), brilho = b.um('.brilho');
      const pilha = b.todos('.pilha');
      const maos = Object.fromEntries(['esq', 'dir'].map((l) => [l, { tras: b.um(`.mao-tras.${l}`), polegar: b.um(`.mao-tras.${l} .polegar`), frente: b.um(`.mao.${l}`), dedos: b.todos(`.mao.${l} .dedo`) }]));
      // abre: 0 segurando, 1 dedos bem abertos. O polegar acompanha a mão, mas fica atrás do que ela segura.
      const pega = (lado, abre) => {
        const m = maos[lado];
        m.tras.setAttribute('transform', m.frente.getAttribute('transform'));
        b.poe(m.polegar, `rotate(${-abre * 20} 22 14)`);
        for (const d of m.dedos) b.poe(d, `translate(${d.dataset.x} 30) rotate(${d.dataset.a * (1 + abre * 1.9)})`);
      };
      const BORDA = 44; // do punho até a borda do saco, presa entre os dedos e o polegar
      const P = 1.7, F = P * 5, T = F + 3.7, CX = 384, FUNDO = 586, SOLTA = 1.24, mod = (t) => ((t % T) + T) % T;
      const ponta = (x, y, g) => [x - 66 * Math.sin(g * GRAU), y + 66 * Math.cos(g * GRAU)];
      const queda = (i) => 0.3 * Math.sqrt((FUNDO - 20 - i * 22 - 408) / 158);
      const fecha = (f) => curva(f, [0.45, 0], [0.9, 1]);
      const desliza = (f) => curva(f, [1.05, 0], [1.3, 34], [1.55, 95], [2.15, 230]);
      const direita = (t) => {
        const c = mod(t), u = c % P, f = c - F;
        if (f < 0) return [
          curva(u, [0, 424], [0.26, 505], [0.53, 604], [0.66, 604], [0.94, 505], [1.2, 424], [P, 424]),
          curva(u, [0, 346], [0.18, 332], [0.53, 440], [0.66, 440], [1.0, 336], [1.2, 346], [P, 346]),
          curva(u, [0, 30], [0.53, -6], [0.66, -6], [1.18, 30], [P, 30])];
        const g = curva(f, [0, 30], [0.45, 34], [1.55, 34], [2.5, 30]);
        const x = f < 1.55 ? curva(f, [0, 424], [0.45, CX + 72 + 25], [0.9, CX + 26 + 25]) : curva(f, [1.55, CX + 51], [2.5, 424]);
        const y = f < 1.55 ? curva(f, [0, 346], [0.45, 400]) + desliza(f) : embala(f, 1.55, 2.6, 495, 346, 234);
        return [x, y, g];
      };
      const sacoX = (f) => (f < 2.3 ? CX : curva(f, [2.3, 66], [2.7, 200], [3.25, CX]));
      const boca = (f) => (f < 2.3 ? 72 - fecha(f) * 46 : curva(f, [2.75, 10], [3.45, 72]));
      const esquerda = (t) => {
        const f = mod(t) - F;
        if (f < 1.55) return [CX - boca(f) - 25, 400 + Math.max(0, desliza(f)), -34];
        const g = curva(f, [1.55, -34], [2.2, 22], [2.4, 22], [3.25, -34]);
        if (f < 2.3) return [curva(f, [1.55, CX - 51], [2.3, 66 - 10 + BORDA * Math.sin(22 * GRAU)]), embala(f, 1.55, 2.3, 495, 400, 234), g];
        return [sacoX(f) - boca(f) + BORDA * Math.sin(g * GRAU), 400 - curva(f, [2.3, 0], [2.75, 14], [3.25, 0]), g];
      };
      return (t) => {
        const c = mod(t), i = Math.floor(c / P), u = c % P, f = c - F, enche = f < 0;
        const [x, y, g] = direita(t), [ex, ey, eg] = esquerda(t);
        // tempo desde a última batida no fundo
        let bateu = -1;
        if (enche) { bateu = u - SOLTA - queda(i); if (bateu < 0 && i > 0) bateu = u + P - SOLTA - queda(i - 1); } else bateu = f + P - SOLTA - queda(4);
        const treme = mola(bateu, 30, 9);
        const nova = f >= 2.3, meia = boca(f), corpoLargo = nova ? curva(f, [2.75, 10], [3.45, 66]) : 66, fe = nova ? 0 : fecha(f);
        const topo = nova ? ey + BORDA * Math.cos(eg * GRAU) - FUNDO : 436 - FUNDO, dy = nova ? 0 : desliza(f);
        const alto = -158 + fe * 26;
        plastico.setAttribute('d', `M${-corpoLargo - 4} -4L${-corpoLargo + fe * 5} ${alto + 52 + treme * 2}Q${-mistura(corpoLargo, meia, 0.7)} ${alto + 24} ${-meia} ${topo}Q0 ${topo + 14 - fe * 8} ${meia} ${topo}Q${mistura(corpoLargo, meia, 0.7)} ${alto + 24} ${corpoLargo - fe * 5} ${alto + 52 - treme * 2}L${corpoLargo + 4} -4Q0 10 ${-corpoLargo - 4} -4Z`);
        b.poe(brilho, `scale(${corpoLargo / 66} 1)`);
        b.poe(saco, `translate(${sacoX(f)} ${FUNDO + dy}) scale(${1 + dy / 900})`);
        pilha.forEach((p, n) => {
          p.setAttribute('opacity', !nova && (!enche || n < i || (n === i && u >= SOLTA + queda(i))) ? 1 : 0);
          b.poe(p, `translate(${(n % 2 ? 3 : -3)} ${-Math.abs(treme) * 2.4 * (n + 1) / 3}) rotate(${n % 2 ? 1.5 : -1})`);
        });
        const naMao = enche && u >= 0.6 && u < SOLTA, cai = u - SOLTA, caindo = enche && cai >= 0 && cai < queda(i);
        solta.setAttribute('opacity', naMao || caindo ? 1 : 0);
        if (naMao) { const [a, d] = ponta(x, y, g); b.poe(solta, `translate(${a} ${d}) rotate(${g * 0.5})`); }
        if (caindo) { const q = cai / queda(i), [a, d] = ponta(424, 346, 30); b.poe(solta, `translate(${mistura(a, CX, q)} ${mistura(d, FUNDO - 20 - i * 22, q * q)}) rotate(${mistura(15, 0, q)})`); }
        // os dedos abrem para pegar e para soltar
        const abre = enche ? curva(u, [0, 0], [0.38, 1], [0.5, 1], [0.6, 0], [SOLTA - 0.05, 0], [SOLTA + 0.05, 1], [P - 0.1, 0]) : curva(f, [0.1, 0], [0.3, 1], [0.45, 0], [1.5, 0], [1.6, 1], [2.2, 0]);
        // corpo acompanha a mão que trabalha
        const segue = (tt) => { const [dx, dy2] = direita(tt), [sx] = esquerda(tt); return [(dx - 424) / 180, limita((dy2 - 346) / 110, 0, 1.3), limita((287 - sx) / 256, 0, 1)]; };
        const [ka, da, la] = segue(t + ANTES), [kd, dd, ld] = segue(t - DEPOIS);
        b.corpo(ka * 22 - la * 62, da * 20 + respira(t), ka * 2 - la * 5);
        b.cabeca(-2 + kd * 9 - ld * 9, 0.3 + dd * 0.6);
        b.braco('esq', ex, ey, eg, 0.84, [1, 0, -0.5]);
        b.braco('dir', x, y, g, 0.84, [1, -0.35, -0.5]);
        pega('dir', abre);
        pega('esq', curva(f, [1.5, 0], [1.65, 0.8], [2.2, 0]));
      };
    },
  };

  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ativas = Object.entries(cenas).map(([nome, monta]) => {
    const svg = document.querySelector(`.c-${nome}`);
    const pose = monta(svg);
    svg.pose = pose;
    pose(0.7);
    return { pose, quadro: svg.closest('li'), t: 0.7 };
  });
  if (!parado) {
    let antes = performance.now(), rolou = -1000, vez = false;
    addEventListener('scroll', () => { rolou = performance.now(); }, { passive: true });
    const passo = (agora) => {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      // Enquanto a página rola, cada cena é redesenhada quadro sim, quadro não: a rolagem fica com a folga.
      const rolando = agora - rolou < 140;
      vez = !vez;
      ativas.forEach((c, i) => {
        if (c.quadro.classList.contains('parado')) return;
        c.t += dt;
        if (!rolando || (i % 2 === 0) === vez) c.pose(c.t);
      });
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
}
