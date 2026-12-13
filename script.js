(function () {
  var root = document.documentElement;
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('toggle');
  var menu = document.getElementById('menu');
  var themeToggle = document.getElementById('themeToggle');
  var scrollProgress = document.getElementById('scrollProgress');
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lightweightMode = matchMedia('(max-width: 900px), (pointer: coarse)').matches ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);
  if (lightweightMode) root.classList.add('performance-mode');

  function updateThemeLabel() {
    var dark = root.dataset.theme === 'dark';
    var label = dark ? 'Ativar modo claro' : 'Ativar modo escuro';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
    themeToggle.setAttribute('aria-pressed', String(dark));
  }
  themeToggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    var reducedMotion = reduceMotion || lightweightMode;
    if (!reducedMotion) {
      themeToggle.classList.remove('is-switching');
      void themeToggle.offsetWidth;
      themeToggle.classList.add('is-switching');
      setTimeout(function () { themeToggle.classList.remove('is-switching'); }, 620);
    }
    function applyTheme() {
      root.dataset.theme = next;
      try { localStorage.setItem('vermais-theme', next); }
      catch (error) { /* The theme still applies to this page. */ }
      updateThemeLabel();
    }
    if (!reducedMotion && document.startViewTransition) {
      document.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  });
  updateThemeLabel();

  function closeMenu(returnFocus) {
    menu.classList.remove('open');
    nav.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', function () {
    var open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () { closeMenu(false); });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.classList.contains('open')) closeMenu(true);
  });
  addEventListener('resize', function () {
    if (innerWidth > 900 && menu.classList.contains('open')) closeMenu(false);
  });
  var scrollFrame = 0;
  function updateScrollChrome() {
    scrollFrame = 0;
    nav.classList.toggle('scrolled', scrollY > 12);
    if (!lightweightMode) {
      var scrollable = document.documentElement.scrollHeight - innerHeight;
      var progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
      scrollProgress.style.transform = 'scaleX(' + progress + ')';
    }
  }
  addEventListener('scroll', function () {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollChrome);
  }, { passive: true });
  addEventListener('resize', updateScrollChrome, { passive: true });
  updateScrollChrome();

  if (!lightweightMode) {
    document.querySelectorAll('.steps article,.stats p,.features li,.people article,.photos img,.startup-grid article').forEach(function (element, index) {
      element.classList.add('reveal', 'motion-item');
      element.style.setProperty('--delay', ((index % 6) * 65) + 'ms');
    });
  }
  var observer = !reduceMotion && 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.1 }) : null;
  document.querySelectorAll('.reveal').forEach(function (element) {
    if (observer) observer.observe(element); else element.classList.add('visible');
  });

  var sectionLinks = Array.from(menu.querySelectorAll('a[href^="#"]'));
  function setActiveSection(id) {
    sectionLinks.forEach(function (link) {
      var active = link.getAttribute('href') === '#' + id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { rootMargin: '-30% 0px -58% 0px', threshold: 0 });
    sectionLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute('href'));
      if (section) sectionObserver.observe(section);
    });
  }

  document.getElementById('year').textContent = new Date().getFullYear();

  var downloadButton = document.getElementById('downloadBtn');
  var records = [
    { src: 'assets/g1.webp', date: '12 de agosto de 2026', dateISO: '2026-08-12', title: 'Registro 16', type: 'Desenvolvimento do projeto', description: 'Desenvolvimento do projeto Ver+, com revisão do aplicativo, testes e melhorias.' },
    { src: 'assets/g2.webp', date: '12 de agosto de 2026', dateISO: '2026-08-12', title: 'Registro 8', type: 'Desenvolvimento do projeto', description: 'Desenvolvimento do projeto Ver+, organização dos materiais e evolução das funcionalidades.' },
    { src: 'assets/g3.webp', date: '12 de agosto de 2026', dateISO: '2026-08-12', title: 'Registro 6', type: 'Desenvolvimento do projeto', description: 'Desenvolvimento do projeto Ver+, com programação, ajustes e validação da experiência.' },
    { src: 'assets/g4.webp', date: '6 de agosto de 2026', dateISO: '2026-08-06', title: 'Registro 2', type: 'Etapas finais', description: 'Alinhamento das etapas finais, revisão do modelo e organização da documentação do projeto.' }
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
          (record.date ? ' ' + record.description : '');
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

  if (!downloadButton) return;
  var downloadLabel = document.getElementById('downloadLabel');
  var version = document.getElementById('version');
  var meta = document.getElementById('meta');
  // Keep the verified current APK available if the optional API lookup fails.
  var fallbackDownloadUrl = downloadButton.href;
  var fallbackVersion = version.textContent;
  var fallbackMeta = meta.textContent;
  var fallbackLabel = downloadLabel.textContent;
  var currentReleaseTag = downloadButton.dataset.releaseTag;
  function olderRelease(tag, minimum) {
    var candidate = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag || '');
    var current = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(minimum || '');
    if (!candidate || !current) return true;
    for (var i = 1; i <= 3; i++) {
      if (+candidate[i] !== +current[i]) return +candidate[i] < +current[i];
    }
    return false;
  }
  downloadButton.addEventListener('click', function (event) {
    if (downloadButton.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });
  var releaseRequested = false;
  function loadLatestRelease() {
    if (releaseRequested) return;
    releaseRequested = true;
    fetch('https://api.github.com/repos/Vermais/ver-mais-site/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (response) { if (!response.ok) throw Error('A primeira versão será publicada em breve'); return response.json(); })
      .then(function (release) {
        // GitHub latest excludes prereleases. Preserve a newer test APK.
        if (olderRelease(release.tag_name, currentReleaseTag)) return;
        var apk = release.assets.find(function (asset) { return /\.apk$/i.test(asset.name); });
        if (!apk) throw Error('A versão mais recente ainda não possui APK');
        downloadButton.href = apk.browser_download_url;
        downloadButton.classList.remove('loading');
        downloadButton.removeAttribute('aria-disabled');
        downloadLabel.textContent = release.prerelease ? 'Baixar versão de teste para Android' : 'Baixar para Android';
        version.textContent = release.name || release.tag_name;
        meta.textContent = '● ' + release.tag_name + ' • ' + (apk.size / 1000000).toFixed(1).replace('.', ',') + ' MB';
      }).catch(function (error) {
        downloadButton.href = fallbackDownloadUrl;
        downloadButton.classList.remove('loading');
        downloadButton.removeAttribute('aria-disabled');
        downloadLabel.textContent = fallbackLabel;
        version.textContent = fallbackVersion;
        meta.textContent = fallbackMeta;
      });
  }
  if ('IntersectionObserver' in window) {
    var downloadObserver = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        loadLatestRelease();
        downloadObserver.disconnect();
      }
    }, { rootMargin: '600px 0px' });
    downloadObserver.observe(document.getElementById('download'));
  } else {
    addEventListener('load', loadLatestRelease, { once: true });
  }

})();
