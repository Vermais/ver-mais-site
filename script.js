(() => {
  'use strict';
  const root = document.documentElement;
  const byId = id => document.getElementById(id);
  const theme = byId('theme');
  const menu = byId('menu');
  const toggle = byId('toggle');
  const project = byId('project');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  byId('year').textContent = new Date().getFullYear();

  function labelTheme(){
    theme.title = root.dataset.theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro';
    theme.setAttribute('aria-label', theme.title);
  }
  labelTheme();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('vermais-theme', root.dataset.theme); } catch {}
    labelTheme();
  });

  // Avoid a tall sticky header when the visitor enlarges the text.
  const bar = document.querySelector('.bar');
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      const tall = bar.offsetHeight > 110;
      bar.classList.toggle('tall', tall);
      root.style.scrollPaddingTop = tall ? '12px' : '';
    }).observe(bar);
  }
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (!open) project.open = false;
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (project.open) {
      project.open = false;
      project.querySelector('summary').focus();
    } else if (menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    } else if (listen && !caption.hidden) closeSpeech();
  });
  for (const action of ['click', 'focusin']) {
    document.addEventListener(action, event => {
      if (toggle.contains(event.target)) return;
      if (!project.contains(event.target)) project.open = false;
      if (!menu.contains(event.target) || (action === 'click' && event.target.closest('a'))) setMenu(false);
    });
  }
  // The menu collapses when enlarged type leaves too little room for the links.
  if ('ResizeObserver' in window) {
    let collapsed = !!toggle.offsetWidth;
    new ResizeObserver(() => {
      const next = !!toggle.offsetWidth;
      if (collapsed !== next) setMenu(false);
      collapsed = next;
    }).observe(toggle);
  }

  const sections = [...document.querySelectorAll('main > section[id]')];
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  function markSection() {
    const current = sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .35).pop() || sections[0];
    for (const link of links) {
      if (link.hash === '#' + current.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  if (links.length) {
    let pending = false;
    window.addEventListener('scroll', () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { markSection(); pending = false; });
    }, {passive:true});
    markSection();
  }
  function openDetails(hash) {
    const target = byId(hash.slice(1));
    if (target?.matches('details')) target.open = true;
  }
  openDetails(location.hash);
  window.addEventListener('hashchange', () => openDetails(location.hash));
  document.querySelectorAll('a[href^="#"]').forEach(link =>
    link.addEventListener('click', () => openDetails(link.hash)));

  // Use the browser's voice for the illustration. Keep the text available even without TTS.
  const listen = byId('listen');
  const caption = byId('caption');
  const speech = window.speechSynthesis;
  let utterance;
  function speechLabel(label, playing) {
    listen.querySelector('b').textContent = label;
    listen.classList.toggle('playing', playing);
    listen.setAttribute('aria-expanded', String(!caption.hidden));
  }
  function closeSpeech() {
    if (utterance) {
      utterance = null;
      speech.cancel();
    }
    caption.hidden = true;
    speechLabel(speech ? 'Ouvir exemplo' : 'Ler exemplo', false);
  }
  if (listen) {
    listen.hidden = false;
    closeSpeech();
    listen.addEventListener('click', () => {
      if (!caption.hidden) return closeSpeech();
      caption.hidden = false;
      const status = caption.querySelector('span');
      status.textContent = '';
      speechLabel('Fechar exemplo', false);
      if (!speech) return;
      const message = new SpeechSynthesisUtterance(caption.firstChild.textContent);
      message.lang = 'pt-BR';
      message.onend = message.onerror = event => {
        if (utterance !== message) return;
        utterance = null;
        if (event.error) status.textContent = ' Voz indisponível neste navegador.';
        speechLabel('Fechar exemplo', false);
      };
      utterance = message;
      speechLabel('Parar áudio', true);
      speech.speak(message);
    });
    window.addEventListener('pagehide', closeSpeech);
    const modal = byId('video');
    const video = modal.querySelector('video');
    if (modal.showModal) byId('demo').addEventListener('click', event => {
      event.preventDefault();
      closeSpeech();
      modal.showModal();
      video.play().catch(() => {});
    });
    modal.querySelector('button').addEventListener('click', () => modal.close());
    modal.addEventListener('click', event => {
      const rect = modal.getBoundingClientRect();
      if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
    });
    video.addEventListener('error', () => {
      byId('videoFallback').hidden = false;
    });
    modal.addEventListener('close', () => { video.pause(); video.currentTime = 0; });
  }

  var records = [
    { src: 'assets/g1.webp', date: '12 de agosto de 2026', dateISO: '2026-08-12', title: 'Teste do assistente', description: 'A tela mostra dois estudantes uniformizados e a descrição que o app gerou para a cena.' },
    { src: 'assets/g2.webp', date: '12 de agosto de 2026', dateISO: '2026-08-12', title: 'Captura no laboratório', description: 'Um estudante aponta a câmera para uma colega sentada entre os computadores.' },
    { src: 'assets/g3.webp', date: '12 de agosto de 2026', dateISO: '2026-08-12', title: 'A resposta na tela', description: 'A tela do tablet mostra a estudante no laboratório e o texto da resposta abaixo da foto.' },
    { src: 'assets/g4.webp', date: '6 de agosto de 2026', dateISO: '2026-08-06', title: 'Reunião da equipe', description: 'Estudantes se reúnem em torno de uma mesa no laboratório da escola para revisar o projeto.' }
  ];
  var pitchSlides = [["Assistência visual em áudio","A proposta do Ver + é descrever em áudio gestos, expressões e mudanças no ambiente."],["O que ouvimos","Pesquisa com três pessoas. Todas destacaram leitura de textos impressos, descrição de cenas e leitura sem internet. Duas preferiram áudio sob demanda."],["Como funciona","A pessoa pergunta, a ESP32-CAM captura, o Guia analisa a imagem com IA online e o aplicativo responde em áudio."],["O Guia na prática","A demonstração usa uma captura real da ESP32-CAM para perguntar ao Guia qual objeto uma pessoa está apontando."],["Mercado e alternativas","Comparação entre OrCam, Envision e Ver +. O pitch propõe um kit Ver + de R$ 399."],["Um negócio acessível e sustentável","Cenário ilustrativo de R$ 200 de custo e R$ 399 de preço proposto por kit, antes dos demais custos."],["Próximos passos","Comparar celular e broche em um piloto, avaliar compreensão, tempo e ajuda necessária, e ampliar os recursos offline."],["Nosso propósito","Ampliar a autonomia, a inclusão e a participação social das pessoas com deficiência visual."]].map(function (slide, index) {
    var number = index + 1;
    return {
      src: 'assets/pitch/slide-' + number + '.jpg',
      thumbnail: 'assets/pitch/miniatura-' + number + '.jpg',
      hasVideo: number === 4,
      title: slide[0],
      description: slide[1]
    };
  });

  function setupGallery(prefix, records, itemLabel) {
    function element(suffix) { return document.getElementById(prefix + suffix); }
    var stage = element('Image').closest('.field-stage');
    var gallery = stage.closest('.field-gallery');
    var image = element('Image');
    var thumbnails = element('Thumbs');
    var current = element('Current');
    var title = element('Title');
    var type = element('Type');
    var description = element('Description');
    var date = element('Date');
    var status = element('Status');
    var watchLink = element('Watch');
    var playButton = element('Play');
    var video = element('Video');
    var index = 0;
    var startTouch;
    function padded(number) { return String(number).padStart(2, '0'); }

    function show(next, announce, focusThumbnail) {
      index = (next + records.length) % records.length;
      var record = records[index];
      var dateLabel = record.date ? ' Data: ' + record.date + '.' : '';
      if (image.getAttribute('src') !== record.src) image.src = record.src;
      image.alt = record.title + ': ' + record.description + dateLabel;
      current.textContent = padded(index + 1);
      title.textContent = record.title;
      if (watchLink) {
        watchLink.hidden = !record.hasVideo;
        if (!record.hasVideo && !video.hidden) {
          video.pause();
          video.hidden = true;
          image.hidden = false;
          stage.classList.remove('is-playing');
        }
        playButton.hidden = !record.hasVideo || !video.hidden;
      }
      if (type) type.textContent = record.type;
      if (description) description.textContent = record.description;
      if (date) {
        date.textContent = record.date;
        date.dateTime = record.dateISO;
      }
      Array.from(thumbnails.children).forEach(function (button, position) {
        var selected = position === index;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      if (announce) {
        var active = thumbnails.children[index];
        var offset = active.getBoundingClientRect().left - thumbnails.getBoundingClientRect().left;
        thumbnails.scrollTo({
          left: thumbnails.scrollLeft + offset - (thumbnails.clientWidth - active.offsetWidth) / 2,
          behavior: reduceMotion ? 'auto' : 'smooth'
        });
        if (focusThumbnail) active.focus({ preventScroll: true });
        status.textContent = itemLabel + ' ' + (index + 1) + ' de ' + records.length + '. ' + record.title + '.' + dateLabel +
          ' ' + record.description;
      }
    }

    records.forEach(function (record, position) {
      var button = document.createElement('button');
      button.className = 'field-thumb';
      button.type = 'button';
      button.setAttribute('aria-label', record.date ? 'Mostrar ' + record.title + ', ' + record.date :
        'Mostrar ' + itemLabel + ' ' + (position + 1) + ': ' + record.title);
      var thumbnail = document.createElement('img');
      thumbnail.src = record.thumbnail || record.src;
      thumbnail.alt = '';
      thumbnail.loading = 'lazy';
      thumbnail.decoding = 'async';
      button.appendChild(thumbnail);
      button.addEventListener('click', function () { show(position, true); });
      thumbnails.appendChild(button);
    });
    if (playButton) {
      playButton.addEventListener('click', function () {
        image.hidden = true;
        playButton.hidden = true;
        video.hidden = false;
        stage.classList.add('is-playing');
        video.focus({ preventScroll: true });
        video.play().catch(function () {
          if (!video.hidden) status.textContent = 'Use os controles do vídeo para reproduzir a demonstração.';
        });
      });
      video.addEventListener('error', function () {
        if (!video.hidden) status.textContent = 'O vídeo não carregou. Use o link para assistir no Canva.';
      });
    }
    element('Total').textContent = padded(records.length);
    element('Prev').addEventListener('click', function () { show(index - 1, true); });
    element('Next').addEventListener('click', function () { show(index + 1, true); });
    gallery.addEventListener('keydown', function (event) {
      if (event.target === video || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1), true, true);
    });
    stage.addEventListener('touchstart', function (event) {
      startTouch = event.target === video ? null : event.changedTouches[0];
    }, { passive: true });
    stage.addEventListener('touchend', function (event) {
      if (!startTouch) return;
      var endTouch = event.changedTouches[0];
      var dx = endTouch.clientX - startTouch.clientX;
      var dy = endTouch.clientY - startTouch.clientY;
      startTouch = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) show(index + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    stage.addEventListener('touchcancel', function () { startTouch = null; }, { passive: true });
    show(0);
  }

  if (document.getElementById('fieldImage')) setupGallery('field', records, 'Registro');
  if (document.getElementById('pitchImage')) setupGallery('pitch', pitchSlides, 'Slide');


})();

(function () {
  'use strict';
  var measurementId = 'G-85LB240T6G';
  var storageKey = 'vermais-analytics-consent';
  var choiceLifetime = 180 * 24 * 60 * 60 * 1000;
  var banner = document.getElementById('analyticsChoice');
  var settings = document.getElementById('analyticsSettings');
  var started = false;
  var production = location.hostname === 'vermais.github.io' &&
    /^\/ver-mais-site(?:\/|$)/.test(location.pathname);
  if (!production) return;

  function readChoice() {
    try {
      var saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && saved.expires > Date.now() &&
          (saved.value === 'granted' || saved.value === 'denied')) return saved.value;
    } catch (error) { /* Storage may be unavailable; ask again on the next visit. */ }
    return null;
  }
  function saveChoice(value) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ value: value, expires: Date.now() + choiceLifetime }));
    } catch (error) { /* The choice still applies to this page. */ }
  }
  function clearAnalyticsCookies() {
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.trim().split('=')[0];
      if (name !== '_ga' && name.indexOf('_ga_') !== 0) return;
      var expired = name + '=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie = expired;
      document.cookie = expired + '; domain=' + location.hostname;
      document.cookie = expired + '; domain=.' + location.hostname;
    });
  }
  function cleanUrl(value) {
    try { var url = new URL(value); return url.origin + url.pathname; }
    catch (error) { return ''; }
  }
  function startAnalytics() {
    if (started) return;
    started = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: cleanUrl(document.referrer),
      cookie_expires: 15552000,
      cookie_update: false
    });
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(tag);
  }
  function setChoice(value) {
    saveChoice(value);
    banner.hidden = true;
    if (value === 'granted') startAnalytics();
    else {
      window['ga-disable-' + measurementId] = true;
      clearAnalyticsCookies();
      if (started) location.reload();
    }
  }
  settings.hidden = false;
  settings.addEventListener('click', function () {
    banner.hidden = false;
    document.getElementById('analyticsAccept').focus();
  });
  document.getElementById('analyticsAccept').addEventListener('click', function () { setChoice('granted'); });
  document.getElementById('analyticsReject').addEventListener('click', function () { setChoice('denied'); });
  document.getElementById('analyticsPrivacyLink').addEventListener('click', function () {
    document.getElementById('privacidade').open = true;
    banner.hidden = true;
    settings.focus();
  });
  var choice = readChoice();
  if (choice === 'granted') startAnalytics();
  else if (choice === 'denied') clearAnalyticsCookies();
  else banner.hidden = false;
}());
