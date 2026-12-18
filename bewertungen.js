/* Seeperle Bansin: Gästebewertungen aus bewertungen.json. */
(() => {
  'use strict';
  const slider = document.getElementById('review-slider');
  const counter = document.getElementById('review-counter');
  const prev = document.getElementById('review-prev');
  const next = document.getElementById('review-next');
  const ratingBox = document.querySelector('#gaestebewertungen .rating-box');
  const hero = document.querySelector('.hero-rating');
  if (!slider || !counter || !prev || !next || !ratingBox) return;

  // Vorhandene Karten bleiben als Sicherheitskopie sichtbar, falls JSON nicht lädt.
  fetch('bewertungen.json', {cache:'no-cache'})
    .then(response => { if (!response.ok) throw Error('HTTP ' + response.status); return response.json(); })
    .then(data => {
      if (!Array.isArray(data) || !data.length) throw Error('Keine Bewertungen');
      const reviews = data.filter(r =>
        typeof r.name === 'string' && r.name.trim() &&
        typeof r.text === 'string' && r.text.trim() &&
        Number.isInteger(r.sterne) && r.sterne >= 1 && r.sterne <= 5
      );
      if (!reviews.length) throw Error('Keine gültigen Bewertungen');
      reviews.sort((a,b) => String(b.datum||'').localeCompare(String(a.datum||'')));
      const cards = reviews.map(r => {
        const card = document.createElement('article'); card.className = 'review-card'; card.hidden = true;
        const stars = document.createElement('div'); stars.className = 'stars'; stars.textContent = '★'.repeat(r.sterne) + '☆'.repeat(5-r.sterne);
        const name = document.createElement('h3'); name.textContent = r.name;
        card.append(stars, name);
        r.text.split(/\n\s*\n/).filter(Boolean).forEach(part => {
          const p = document.createElement('p'); p.textContent = part.trim(); card.append(p);
        });
        const month = document.createElement('p'); month.className = 'note'; month.textContent = 'Aufenthalt: ' + (r.monat || r.datum || 'nicht angegeben'); card.append(month);
        return card;
      });
      slider.replaceChildren(...cards);
      const average = reviews.reduce((sum,r)=>sum+r.sterne,0)/reviews.length;
      const score = average.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1});
      const label = reviews.length === 1 ? 'Gästebewertung' : 'Gästebewertungen';
      const number = ratingBox.querySelector('.rating-number');
      const note = ratingBox.querySelector('.note');
      const ratingStars = ratingBox.querySelector('.rating-stars');
      if (number) number.textContent = score + ' von 5 Sternen';
      if (note) note.textContent = 'Basierend auf ' + reviews.length + ' ' + label;
      if (ratingStars) ratingStars.textContent = '★'.repeat(Math.round(average)) + '☆'.repeat(5-Math.round(average));
      if (hero) {
        const heroText = hero.querySelector('span:not(.stars)');
        const heroStars = hero.querySelector('.stars');
        if (heroText) heroText.textContent = score + ' von 5 Sternen | ' + reviews.length + ' ' + label;
        if (heroStars) heroStars.textContent = '★'.repeat(Math.round(average)) + '☆'.repeat(5-Math.round(average));
      }
      let index = 0;
      function render() {
        cards.forEach((c,i)=>{ c.hidden = i !== index; });
        counter.textContent = 'Bewertung ' + (index+1) + ' von ' + cards.length;
      }
      // Die vorhandenen HTML-Listener bleiben registriert, deshalb werden die
      // Buttons durch identische Klone ersetzt, um Doppelsteuerung zu vermeiden.
      const newPrev = prev.cloneNode(true), newNext = next.cloneNode(true);
      prev.replaceWith(newPrev); next.replaceWith(newNext);
      newPrev.addEventListener('click',()=>{index=(index-1+cards.length)%cards.length;render();});
      newNext.addEventListener('click',()=>{index=(index+1)%cards.length;render();});
      render();
    })
    .catch(err => console.warn('Bewertungen: JSON konnte nicht geladen werden. Bestehende HTML-Bewertungen bleiben sichtbar.', err));
})();
