/* Seeperle Bansin – Verbesserungen ausschließlich für Tablet und Smartphone. */
(() => {
  'use strict';
  const nav = document.querySelector('.nav');
  const navWrap = nav?.querySelector('.wrap');
  const links = nav?.querySelector('.navlinks');
  if (!nav || !navWrap || !links || document.getElementById('seeperle-mobile-toggle')) return;

  const css = document.createElement('style');
  css.textContent = `
    @media (max-width:900px) {
      .nav{z-index:30;padding:12px 0}
      .nav .wrap{align-items:center}
      .nav .brand{font-size:clamp(.82rem,2.4vw,1.1rem)}
      #seeperle-mobile-toggle{display:inline-flex;align-items:center;gap:7px;background:#163a52ed;color:#fff;border:1px solid #ffffff99;border-radius:11px;padding:9px 12px;font:700 14px system-ui,sans-serif;min-height:44px}
      .navlinks.seeperle-mobile-open{display:flex;position:absolute;top:calc(100% - 1px);left:18px;right:18px;background:#163a52;box-shadow:0 12px 25px #0005;border:1px solid #ffffff33;border-radius:14px;padding:12px;flex-direction:column;gap:0;max-height:min(70vh,500px);overflow:auto}
      .navlinks.seeperle-mobile-open a{display:block;padding:10px 12px;min-height:44px;border-radius:8px}
      .navlinks.seeperle-mobile-open a:focus-visible{outline:3px solid #e1ad45}
      .room-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
      .room-card img{object-fit:cover}
      .seeperle-calendar{width:100%;max-width:750px}
      .cal-day{touch-action:manipulation}
      .review-controls button{min-height:44px}
      .hero-content{padding-top:125px}
    }
    @media (max-width:560px) {
      .room-grid{grid-template-columns:1fr;gap:12px}
      .room-card{display:grid;grid-template-columns:42% minmax(0,1fr);min-height:132px}
      .room-card img{height:100%;min-height:132px}
      .room-caption{padding:14px}
      .seeperle-calendar{border-radius:12px}
      .cal-grid{gap:2px}
      .cal-day{min-height:49px;padding:2px 0;font-size:13px}
      .cal-event-wrap,.cal-event-wrap>.cal-day{min-height:49px}
      .cal-event-badge{min-width:22px;min-height:21px}
      .cal-legend{gap:12px;flex-wrap:wrap;font-size:12px}
      .cal-price{padding:16px 10px}
      .cal-price .btn{margin:5px 2px;min-height:44px}
      .review-card{padding:22px 17px;overflow-wrap:anywhere}
      .review-controls{gap:8px}
      .review-controls button{padding:10px 12px}
      .hero{min-height:78vh}
      .hero-content{padding-bottom:75px}
      .mobile-cta{bottom:max(10px,env(safe-area-inset-bottom));}
      body{padding-bottom:58px}
    }
    @media (min-width:901px){#seeperle-mobile-toggle{display:none!important}}
  `;
  document.head.append(css);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'seeperle-mobile-toggle';
  toggle.setAttribute('aria-label','Menü öffnen');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','seeperle-navlinks');
  toggle.textContent = '☰ Menü';
  links.id = 'seeperle-navlinks';
  navWrap.append(toggle);

  function closeMenu() {
    links.classList.remove('seeperle-mobile-open');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Menü öffnen');
    toggle.textContent='☰ Menü';
  }
  toggle.addEventListener('click', () => {
    const open = !links.classList.contains('seeperle-mobile-open');
    links.classList.toggle('seeperle-mobile-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
    toggle.textContent=open?'✕ Schließen':'☰ Menü';
  });
  links.addEventListener('click', e => {if (e.target.closest('a')) closeMenu();});
  document.addEventListener('keydown', e => {
    if (e.key==='Escape' && links.classList.contains('seeperle-mobile-open')) {closeMenu();toggle.focus();}
  });
  document.addEventListener('click', e => {
    if (links.classList.contains('seeperle-mobile-open') && !nav.contains(e.target)) closeMenu();
  });
  window.matchMedia('(min-width:901px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
})();
