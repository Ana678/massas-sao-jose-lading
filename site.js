// Contatos da empresa. Se mudar aqui, mude também na lista de contatos do index.html.
const CONTATO = {
  whatsapp: '5581996559094',   // só números, com 55 e DDD
  instagram: 'massassaojose',  // só o usuário, sem @
};

const zap = (texto) => CONTATO.whatsapp && `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(texto)}`;
const links = {
  whatsapp: zap('Olá! Vim pelo site da Massas São José.'),
  revenda: zap('Olá! Vim pelo site e quero ser revendedor da Massas São José.'),
  instagram: CONTATO.instagram && `https://www.instagram.com/${CONTATO.instagram}/`,
};
const legenda = {
  whatsapp: CONTATO.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3'),
  instagram: `@${CONTATO.instagram}`,
};
for (const [tipo, url] of Object.entries(links)) {
  if (!url) continue;
  for (const a of document.querySelectorAll(`a[data-contato="${tipo}"]`)) {
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    const small = a.querySelector('small');
    if (small) small.textContent = legenda[tipo];
  }
}

// Um só ouvinte de rolagem, no ritmo da tela.
const rolagens = [];
const aoRolar = (f) => rolagens.push(f);
let marcado = false;
addEventListener('scroll', () => {
  if (marcado) return;
  marcado = true;
  requestAnimationFrame(() => { marcado = false; const y = Math.max(0, scrollY); rolagens.forEach((f) => f(y)); });
}, { passive: true });

// No computador, depois da abertura, o menu some ao descer e volta ao subir. No celular ele fica só no topo da página.
const telaPequena = matchMedia('(max-width: 860px)');
const topo = document.querySelector('.topo');
let antes = scrollY;
aoRolar((y) => {
  const anda = y - antes;
  if (telaPequena.matches || y < (topo.classList.contains('preso') ? 8 : innerHeight * 0.7)) topo.classList.remove('preso', 'anima', 'mostra');
  else if (!topo.classList.contains('preso')) {
    topo.classList.add('preso');
    topo.offsetHeight; // fixa a posição escondida antes de ligar a transição
    topo.classList.add('anima');
  }
  if (Math.abs(anda) < 6) return;
  topo.classList.toggle('mostra', anda < 0 && topo.classList.contains('preso'));
  antes = y;
});

// As cenas e o vídeo do café só se mexem quando aparecem na tela.
const feitio = document.querySelector('.feitio');
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visiveis = new Set();
const moveis = feitio.querySelectorAll('.passos li, .cafe');
const atualizar = (el) => {
  const anda = !semMovimento && visiveis.has(el);
  el.classList.toggle('parado', !anda);
  const video = el.querySelector('video');
  if (anda) video?.play().catch(() => {});
  else video?.pause();
};
const observador = new IntersectionObserver((itens) => {
  for (const { target, isIntersecting } of itens) {
    visiveis[isIntersecting ? 'add' : 'delete'](target);
    atualizar(target);
  }
}, { threshold: 0.1 });
moveis.forEach((el) => observador.observe(el));

// Tema claro e escuro, com a escolha guardada no navegador.
const raiz = document.documentElement;
const botaoTema = document.getElementById('tema');
const pintar = () => {
  const escuro = raiz.dataset.tema === 'escuro';
  botaoTema.setAttribute('aria-label', escuro ? 'Usar tema claro' : 'Usar tema escuro');
  document.querySelector('meta[name="theme-color"]').content = escuro ? '#151d36' : '#f5eee3';
};
botaoTema.hidden = false;
pintar();
botaoTema.addEventListener('click', () => {
  raiz.dataset.tema = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  try { localStorage.setItem('tema', raiz.dataset.tema); } catch {}
  pintar();
});

if (!semMovimento) {
  // O sol se põe atrás da serra.
  const sol = document.querySelector('.sol');
  aoRolar((y) => {
    if (y < innerHeight * 1.2) sol.style.transform = `translateY(${y * 0.62}px)`;
  });

  // Títulos, textos e fotos sobem de leve ao aparecer, uma vez só. O que já está na tela não se mexe.
  const chegada = new IntersectionObserver((itens) => {
    itens.filter((i) => i.isIntersecting).forEach(({ target }, n) => {
      target.style.setProperty('--n', n);
      target.classList.add('chegou');
      chegada.unobserve(target);
      target.addEventListener('transitionend', () => target.classList.remove('chega', 'chegou'), { once: true });
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const el of document.querySelectorAll('.historia-texto > *, .feitio-topo, .passos, .cafe > div, .bolachas > h2, .bolachas li > *, .doces, .familia figure, .familia > div > *, .revenda-topo > *, .fecho h2, .fecho p, .contatos')) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('chega');
    chegada.observe(el);
  }

  // O carro anda sozinho e descansa quando sai da tela.
  const pista = document.querySelector('.pista');
  new IntersectionObserver(([item]) => pista.classList.toggle('parado', !item.isIntersecting)).observe(pista);
}
