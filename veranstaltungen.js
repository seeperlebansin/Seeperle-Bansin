/* Seeperle Bansin: kleine Veranstaltungssymbole im bestehenden Kalender. */
(() => {
  'use strict';
  const grid = document.getElementById('cal-grid');
  const calendar = document.querySelector('.seeperle-calendar');
  if (!grid || !calendar) return;
  const css = document.createElement('style');
  css.textContent = `
    .cal-event-wrap{position:relative;min-width:0;min-height:66px}
    .cal-event-wrap>.cal-day{width:100%;height:100%;min-height:66px;padding-bottom:17px}
    .cal-event-badge{position:absolute;right:2px;bottom:2px;z-index:2;border:1px solid #fff;border-radius:999px;background:#fff7dc;color:#173c50;min-width:26px;min-height:24px;padding:1px 3px;font-size:15px;line-height:1;box-shadow:0 1px 4px #0002}
    .cal-event-badge:focus-visible{outline:3px solid #e1ad45;outline-offset:2px}
    .cal-event-dialog{margin:12px 0 16px;background:white;border:1px solid #e2d3bc;border-radius:14px;padding:17px;font-family:system-ui,sans-serif;box-shadow:0 6px 20px #163a5214}
    .cal-event-dialog h3{margin:0 0 6px;color:#163a52;font-size:1.1rem}
    .cal-event-dialog p{margin:5px 0}
    .cal-event-dialog a{color:#176a73;font-weight:700}
    .cal-event-close{float:right;border:0;border-radius:8px;background:#e9eeee;padding:3px 9px;color:#163a52}
    .cal-event-hint{font:12px system-ui,sans-serif;text-align:center;margin:12px 0 0;color:#52636c}
    @media(max-width:560px){.cal-event-wrap,.cal-event-wrap>.cal-day{min-height:48px}.cal-event-wrap>.cal-day{padding-bottom:13px}.cal-event-badge{font-size:12px;min-width:21px;min-height:20px;right:0;bottom:0;padding:1px}}
  `;
  document.head.append(css);
  const info = document.createElement('div');
  info.className = 'cal-event-dialog';
  info.id = 'cal-event-info';
  info.hidden = true;
  info.setAttribute('aria-live','polite');
  const hint = document.createElement('p');
  hint.className = 'cal-event-hint';
  hint.textContent = '🎵 Symbol anklicken: Veranstaltungen und Konzerte auf Usedom ansehen.';
  grid.after(hint, info);
  const icons = {konzert:'🎵',festival:'🎉',kultur:'🎭',fest:'🎉',saison:'🎄',sport:'🏃'};
  let events = new Map();
  let busy = false;
  const dateLabel = s => {const [y,m,d]=s.split('-').map(Number);return new Intl.DateTimeFormat('de-DE',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d)))};
  function show(date, items) {
    info.replaceChildren();
    const close = document.createElement('button');
    close.type='button';close.className='cal-event-close';close.textContent='✕';close.setAttribute('aria-label','Veranstaltungsdetails schließen');
    close.addEventListener('click',()=>{info.hidden=true});
    info.append(close);
    const h=document.createElement('h3');h.textContent='📅 '+dateLabel(date);info.append(h);
    items.forEach(ev=>{
      const title=document.createElement('p');const strong=document.createElement('strong');strong.textContent=(icons[ev.typ]||'📅')+' '+ev.titel;title.append(strong);info.append(title);
      const detail=document.createElement('p');detail.textContent=[ev.zeit,ev.ort].filter(Boolean).join(' · ');info.append(detail);
      if(/^https:\/\//.test(ev.url||'')){const link=document.createElement('a');link.href=ev.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Weitere Informationen ↗';info.append(link)}
    });
    info.hidden=false;
    info.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function decorate(){
    if(busy)return;busy=true;
    try{
      const title=document.getElementById('cal-title');
      const match=title?.textContent?.match(/(\d{4})/);
      if(!match)return;
      const year=Number(match[1]);
      const months=['januar','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'];
      const month=months.findIndex(m=>title.textContent.toLocaleLowerCase('de-DE').includes(m));
      if(month<0)return;
      const buttons=[...grid.querySelectorAll(':scope > button.cal-day:not(.empty)')];
      buttons.forEach(button=>{
        const day=Number(button.querySelector('span')?.textContent?.replace(/\D/g,''));
        if(!day||day>31)return;
        const key=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const list=events.get(key);
        if(!list?.length)return;
        const wrapper=document.createElement('div');wrapper.className='cal-event-wrap';
        button.replaceWith(wrapper);wrapper.append(button);
        const badge=document.createElement('button');badge.type='button';badge.className='cal-event-badge';
        badge.textContent=list.length>1?'📅':(icons[list[0].typ]||'📅');
        badge.setAttribute('aria-label',`${list.length} Veranstaltung${list.length>1?'en':''} am ${dateLabel(key)} anzeigen`);
        badge.title=list.map(x=>x.titel).join(', ');
        badge.addEventListener('click',()=>show(key,list));wrapper.append(badge);
      });
    } finally {busy=false;}
  }
  const observer=new MutationObserver(()=>decorate());
  observer.observe(grid,{childList:true});
  fetch('veranstaltungen.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(data=>{
    if(!Array.isArray(data))throw Error('Kein Array');
    events=new Map();
    data.forEach(ev=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(ev.datum||'')||!ev.titel)return;const list=events.get(ev.datum)||[];list.push(ev);events.set(ev.datum,list)});
    decorate();
  }).catch(err=>{console.warn('Seeperle Veranstaltungen konnten nicht geladen werden:',err);hint.textContent='Veranstaltungshinweise sind momentan nicht verfügbar.'});
})();
