(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu e barra que se esconde ao descer
  const topo = $('.topo'), abre = $('.abre'), menu = $('#menu');
  const fechar = () => { menu.hidden = true; abre.setAttribute('aria-expanded', 'false'); };
  abre.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    abre.setAttribute('aria-expanded', String(!menu.hidden));
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) fechar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  document.addEventListener('click', e => { if (!e.target.closest('.topo')) fechar(); });

  const fundo = $('.hero-foto img');
  let ultimo = scrollY, marcado = false;
  addEventListener('scroll', () => {
    if (marcado) return;
    marcado = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      if (menu.hidden) topo.classList.toggle('some', y > ultimo && y > 140);
      if (!calmo && fundo && y < innerHeight) fundo.style.transform = `translate3d(0,${y * .12}px,0) scale(${1 + y * .0001})`;
      ultimo = y;
      marcado = false;
    });
  }, { passive: true });

  // revelar ao rolar
  if ('IntersectionObserver' in window && !calmo) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vi'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rev').forEach(el => io.observe(el));
  }

  // mapa só quando chega perto
  const mapa = $('.mapa');
  if (mapa) new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    const f = document.createElement('iframe');
    f.src = mapa.dataset.src;
    f.title = 'Mapa do Spa Meu Momento';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    mapa.append(f);
    o.disconnect();
  }, { rootMargin: '200px' }).observe(mapa);

  // carrosséis
  $$('.carro').forEach(c => {
    const ul = $('ul', c), itens = $$('li', c), conta = $('.conta', c);
    const passo = () => itens[1].offsetLeft - itens[0].offsetLeft;
    const indice = () => Math.round(ul.scrollLeft / passo());
    const ir = d => {
      const max = ul.scrollWidth - ul.clientWidth;
      let x = ul.scrollLeft + d * passo();
      if (d > 0 && ul.scrollLeft >= max - 4) x = 0;
      if (d < 0 && ul.scrollLeft <= 4) x = max;
      ul.scrollTo({ left: x, behavior: calmo ? 'auto' : 'smooth' });
    };
    let parado = calmo, visivel = false;
    $$('.setas button', c).forEach(b => b.addEventListener('click', () => { parado = true; ir(+b.dataset.d); }));
    ['pointerdown', 'focusin', 'wheel'].forEach(t => c.addEventListener(t, () => { parado = true; }, { passive: true }));
    ul.addEventListener('scroll', () => {
      const fim = ul.scrollLeft >= ul.scrollWidth - ul.clientWidth - 4;
      conta.textContent = `${fim ? itens.length : indice() + 1} / ${itens.length}`;
    }, { passive: true });
    new IntersectionObserver(es => { visivel = es[0].isIntersecting; }, { threshold: .5 }).observe(ul);
    setInterval(() => { if (visivel && !parado && !document.hidden) ir(1); }, 3800);
  });

  // ampliar foto
  const dlg = $('.foto'), grande = $('img', dlg);
  let lista = [], atual = 0;
  const mostra = i => {
    atual = (i + lista.length) % lista.length;
    grande.src = lista[atual].href;
    grande.alt = $('img', lista[atual]).alt;
  };
  $$('.carro').forEach(c => $$('a', c).forEach((a, i, todos) => a.addEventListener('click', e => {
    e.preventDefault();
    lista = todos;
    mostra(i);
    dlg.showModal();
  })));
  $('.fecha', dlg).addEventListener('click', () => dlg.close());
  $('.ant', dlg).addEventListener('click', () => mostra(atual - 1));
  $('.prox', dlg).addEventListener('click', () => mostra(atual + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // depoimentos longos
  $$('.ler').forEach(b => b.addEventListener('click', () => {
    const aberto = b.previousElementSibling.classList.toggle('corta') === false;
    b.setAttribute('aria-expanded', String(aberto));
    b.textContent = aberto ? 'Ver menos' : 'Ver mais';
  }));
})();
