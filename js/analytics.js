/*
 * Google Analytics 4 (gtag) com Consent Mode v2.
 * Nada é carregado nem enviado até o visitante aceitar o banner (LGPD).
 */
(function () {
  const GA_ID = 'G-SV6TLWVVWZ';
  const KEY = 'pp-analytics-consent';
  const enabled = /^G-[A-Z0-9]{6,}$/.test(GA_ID);
  let loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function load() {
    if (loaded || !enabled) return;
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true, allow_google_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const write = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  function banner() {
    const el = document.createElement('div');
    el.className = 'consent';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Preferência de analytics');
    el.innerHTML = '<p>Uso o Google Analytics para entender como este estudo é lido. Só mede se você aceitar. Os eventos do protótipo usam dados fictícios.</p>' +
      '<div><button type="button" data-c="no">Recusar</button><button type="button" data-c="yes">Aceitar</button></div>';
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      write(b.dataset.c);
      if (b.dataset.c === 'yes') load();
      el.remove();
    });
    document.body.appendChild(el);
  }

  /* API usada pelo protótipo: no-op sem consentimento. */
  window.PPAnalytics = {
    track(name, props) {
      if (loaded) gtag('event', name, Object.assign({ source: 'prototype' }, props || {}));
    }
  };

  if (!enabled) return;
  const saved = read();
  if (saved === 'yes') load();
  else if (saved !== 'no') banner();
})();
