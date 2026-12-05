(function () {
  'use strict';
  const key = 'villa_analytics_consent_v1';
  const gaId = 'G-W22TNJ6FR9';
  const noop = { track() {}, trackOnce() { return false; } };
  window.cro = noop;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const locale = (document.documentElement.lang || 'en').slice(0, 2);
  const strings = {
    en: ['Cookie choices', 'We use optional analytics to understand visits and improve the website. You can accept or reject them. Essential storage supports your choices and requested features.', 'Accept analytics', 'Reject analytics', 'Cookie settings'],
    it: ['Scelte sui cookie', 'Usiamo analisi facoltative per capire le visite e migliorare il sito. Puoi accettarle o rifiutarle. La memoria essenziale supporta le tue scelte e le funzioni richieste.', 'Accetta analisi', 'Rifiuta analisi', 'Impostazioni cookie'],
    de: ['Cookie-Auswahl', 'Wir verwenden optionale Analysen, um Besuche zu verstehen und die Website zu verbessern. Sie können zustimmen oder ablehnen. Notwendige Speicherung unterstützt Ihre Auswahl und angeforderte Funktionen.', 'Analyse erlauben', 'Analyse ablehnen', 'Cookie-Einstellungen'],
    nl: ['Cookiekeuzes', 'We gebruiken optionele analyses om bezoeken te begrijpen en de website te verbeteren. U kunt deze accepteren of weigeren. Noodzakelijke opslag ondersteunt uw keuzes en gevraagde functies.', 'Analyse toestaan', 'Analyse weigeren', 'Cookie-instellingen']
  };
  const t = strings[locale] || strings.en;
  function loadAnalytics() {
    if (window.villaAnalyticsLoaded) return;
    window.villaAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
    const ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
    document.head.appendChild(ga);
    if (document.documentElement.dataset.croSite) {
      const cro = document.createElement('script');
      cro.src = '/cro.js?v=20261205-consent';
      document.head.appendChild(cro);
    }
  }
  function clearAnalytics() {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const name = localStorage.key(i);
        if (name && name.startsWith('cro_')) localStorage.removeItem(name);
      }
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const name = sessionStorage.key(i);
        if (name && name.startsWith('cro_')) sessionStorage.removeItem(name);
      }
    } catch {}
    for (const name of document.cookie.split(';').map(s => s.trim().split('=')[0]).filter(n => /^(_ga|_gid|_gat)/.test(n))) {
      for (const domain of ['', '; domain=.villatullia.it', '; domain=villatullia.it']) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain;
      }
    }
  }
  if (choice === 'accepted') loadAnalytics();
  document.addEventListener('DOMContentLoaded', function () {
    const style = document.createElement('style');
    style.textContent = '.villa-consent-settings{position:fixed;left:12px;bottom:12px;z-index:10000;padding:7px 10px;border:1px solid #173d2b;background:#fff;color:#173d2b;font:13px Arial,sans-serif;cursor:pointer}.villa-consent-panel{position:fixed;left:12px;right:12px;bottom:12px;z-index:10001;max-width:560px;margin:auto;padding:20px;background:#fff;color:#263126;box-shadow:0 8px 36px #0005;font:15px/1.5 Arial,sans-serif}.villa-consent-panel h2{margin:0 0 8px;font:600 23px Georgia,serif}.villa-consent-panel p{margin:0 0 14px}.villa-consent-actions{display:flex;flex-wrap:wrap;gap:9px}.villa-consent-actions button{padding:10px 14px;border:1px solid #173d2b;background:#173d2b;color:#fff;font:600 14px Arial,sans-serif;cursor:pointer}.villa-consent-actions button:last-child{background:#fff;color:#173d2b}';
    document.head.appendChild(style);
    const settings = document.createElement('button');
    settings.type = 'button'; settings.className = 'villa-consent-settings'; settings.textContent = t[4];
    const panel = document.createElement('section');
    panel.className = 'villa-consent-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', t[0]);
    const title = document.createElement('h2'); title.textContent = t[0];
    const description = document.createElement('p'); description.textContent = t[1] + ' ';
    const link = document.createElement('a'); link.href = '/privacy.html'; link.textContent = 'Privacy'; description.appendChild(link);
    const actions = document.createElement('div'); actions.className = 'villa-consent-actions';
    function setChoice(value) {
      try { localStorage.setItem(key, value); } catch {}
      panel.hidden = true;
      if (value === 'accepted') loadAnalytics();
      else { clearAnalytics(); if (window.villaAnalyticsLoaded) location.reload(); }
    }
    for (const [label, value] of [[t[2], 'accepted'], [t[3], 'rejected']]) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
      button.addEventListener('click', () => setChoice(value)); actions.appendChild(button);
    }
    panel.append(title, description, actions);
    settings.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); });
    panel.hidden = choice === 'accepted' || choice === 'rejected';
    document.body.append(settings, panel);
  });
})();
