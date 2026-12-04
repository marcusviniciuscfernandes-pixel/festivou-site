/* ==========================================================================
   Festivou Eventos - Interatividade Editorial (festivou.com)
   ========================================================================== */

(() => {
  const WHATSAPP_NUMBER = '5537984128204';
  const EMAIL_DEST = 'festivoueventos@gmail.com';
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_DEST}`;

  // --- 1. Header transparente no topo -> branco ao rolar ---
  const siteHeader = document.getElementById('siteHeader');
  function updateHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  // --- 2. Menu Mobile ---
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  function setDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (navToggle) navToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  navToggle?.addEventListener('click', () => setDrawer(true));
  drawerClose?.addEventListener('click', () => setDrawer(false));
  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  // --- 2b. Carrossel Instagram (Botões + Autoplay silencioso + Som + Lightbox) ---
  const igCarousel = document.getElementById('igCarousel');
  const carouselPrev = document.getElementById('carouselPrev');
  const carouselNext = document.getElementById('carouselNext');

  if (igCarousel) {
    const getStep = () => {
      const firstSlide = igCarousel.querySelector('.ig-slide');
      return firstSlide ? firstSlide.getBoundingClientRect().width + 18 : 280;
    };

    carouselPrev?.addEventListener('click', () => {
      igCarousel.scrollBy({ left: -getStep(), behavior: 'smooth' });
    });

    carouselNext?.addEventListener('click', () => {
      igCarousel.scrollBy({ left: getStep(), behavior: 'smooth' });
    });

    const igVideos = igCarousel.querySelectorAll('video');
    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              vid.play().catch(() => {});
            } else {
              vid.pause();
            }
          });
        },
        { threshold: 0.35 }
      );
      igVideos.forEach((v) => videoObserver.observe(v));
    }

    igCarousel.querySelectorAll('.ig-sound-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slide = btn.closest('.ig-slide');
        const vid = slide?.querySelector('video');
        if (!vid) return;
        const willUnmute = vid.muted;
        // Silencia outros vídeos antes de ativar áudio deste
        igVideos.forEach((other) => {
          if (other !== vid) {
            other.muted = true;
            const otherBtn = other.closest('.ig-slide')?.querySelector('.ig-sound-btn');
            if (otherBtn) {
              otherBtn.setAttribute('aria-pressed', 'false');
              otherBtn.textContent = 'Som';
            }
          }
        });
        vid.muted = !willUnmute;
        if (willUnmute) vid.play().catch(() => {});
        btn.setAttribute('aria-pressed', String(willUnmute));
        btn.textContent = willUnmute ? 'Silenciar' : 'Som';
      });
    });
  }

  // --- 3. Palco Interativo das Estações ---
  const tabButtons = document.querySelectorAll('.station-tab-btn');
  const stagePanels = document.querySelectorAll('.station-stage');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = `panel-${btn.dataset.tab}`;
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      stagePanels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    });
  });

  // Troca de miniaturas e setas de carrossel dentro do palco da estação
  document.querySelectorAll('.station-thumbs').forEach((thumbsWrap) => {
    const stage = thumbsWrap.closest('.station-stage');
    const mainImg = stage?.querySelector('.station-stage-photo');
    const thumbs = Array.from(thumbsWrap.querySelectorAll('.station-thumb'));

    const activateThumb = (index) => {
      if (!thumbs.length) return;
      const safeIndex = (index + thumbs.length) % thumbs.length;
      const targetThumb = thumbs[safeIndex];
      const src = targetThumb.dataset.src;
      if (src && mainImg) {
        mainImg.src = src;
      }
      thumbs.forEach((t, idx) => t.classList.toggle('is-active', idx === safeIndex));
      targetThumb.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    };

    thumbs.forEach((thumb, idx) => {
      thumb.addEventListener('click', () => activateThumb(idx));
    });

    if (thumbs.length > 1 && mainImg && mainImg.parentElement) {
      const frame = document.createElement('div');
      frame.className = 'station-photo-frame';
      mainImg.parentElement.insertBefore(frame, mainImg);
      frame.appendChild(mainImg);

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'station-carousel-arrow station-carousel-arrow--prev';
      prevBtn.setAttribute('aria-label', 'Foto anterior da estação');
      prevBtn.textContent = '‹';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'station-carousel-arrow station-carousel-arrow--next';
      nextBtn.setAttribute('aria-label', 'Próxima foto da estação');
      nextBtn.textContent = '›';

      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const activeIdx = Math.max(0, thumbs.findIndex((t) => t.classList.contains('is-active')));
        activateThumb(activeIdx - 1);
      });

      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const activeIdx = Math.max(0, thumbs.findIndex((t) => t.classList.contains('is-active')));
        activateThumb(activeIdx + 1);
      });

      frame.appendChild(prevBtn);
      frame.appendChild(nextBtn);
    }
  });

  // --- 4. Sincronização de Estações (Palco <-> Formulário) ---
  const stationCheckboxes = document.querySelectorAll('input[name="Estacoes[]"]');
  const listPickButtons = document.querySelectorAll('.station-pick-toggle');
  const stagePickButtons = document.querySelectorAll('.stage-pick-btn');
  const selectionCounter = document.getElementById('selectionCounter');
  const selectionJump = document.getElementById('selectionJump');

  function syncStationSelection() {
    const selected = Array.from(stationCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    listPickButtons.forEach((btn) => {
      const picked = selected.includes(btn.dataset.pick);
      btn.classList.toggle('is-picked', picked);
      btn.setAttribute('aria-pressed', String(picked));
      btn.textContent = picked ? 'Incluída' : 'Incluir';
    });

    stagePickButtons.forEach((btn) => {
      const picked = selected.includes(btn.dataset.pick);
      btn.setAttribute('aria-pressed', String(picked));
      btn.textContent = picked ? 'Incluída no orçamento' : 'Incluir no orçamento';
    });

    if (selectionCounter) {
      if (selected.length === 0) {
        selectionCounter.textContent = 'Nenhuma estação selecionada';
      } else if (selected.length === 1) {
        selectionCounter.textContent = `1 estação selecionada: ${selected[0]}`;
      } else {
        selectionCounter.textContent = `${selected.length} estações selecionadas`;
      }
    }

    if (selectionJump) {
      selectionJump.hidden = selected.length === 0;
    }
  }

  function toggleStationByName(name) {
    const targetCb = Array.from(stationCheckboxes).find((cb) => cb.value === name);
    if (targetCb) {
      targetCb.checked = !targetCb.checked;
      syncStationSelection();
    }
  }

  listPickButtons.forEach((btn) => {
    btn.addEventListener('click', () => toggleStationByName(btn.dataset.pick));
  });

  stagePickButtons.forEach((btn) => {
    btn.addEventListener('click', () => toggleStationByName(btn.dataset.pick));
  });

  stationCheckboxes.forEach((cb) => {
    cb.addEventListener('change', syncStationSelection);
  });

  syncStationSelection();

  // --- 5. Lightbox para Palco e Galeria ---
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let galleryItems = [];
  let currentIndex = 0;

  function renderLightboxItem() {
    const item = galleryItems[currentIndex];
    if (!item || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxCaption.textContent =
      galleryItems.length > 1
        ? `${item.caption} (${currentIndex + 1}/${galleryItems.length})`
        : item.caption;
    if (lightboxPrev && lightboxNext) {
      const multi = galleryItems.length > 1;
      lightboxPrev.hidden = !multi;
      lightboxNext.hidden = !multi;
    }
  }

  function openLightbox(items, index = 0) {
    galleryItems = items;
    currentIndex = index;
    renderLightboxItem();
    if (lightbox) {
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  // Clique na foto principal do palco da estação ativa
  document.querySelectorAll('.station-stage-photo').forEach((photoEl) => {
    photoEl.addEventListener('click', () => {
      const stage = photoEl.closest('.station-stage');
      const stationName = stage?.dataset.station || 'Festivou Eventos';
      const thumbs = Array.from(stage?.querySelectorAll('.station-thumb') || []);
      if (thumbs.length > 0) {
        const items = thumbs.map((t) => ({
          src: t.dataset.src || '',
          caption: t.getAttribute('aria-label') || `${stationName}: Festivou Eventos`,
        }));
        const activeIdx = Math.max(0, thumbs.findIndex((t) => t.classList.contains('is-active')));
        openLightbox(items, activeIdx);
      } else {
        openLightbox([
          {
            src: photoEl.getAttribute('src') || '',
            caption: photoEl.dataset.lightboxCaption || stationName,
          },
        ], 0);
      }
    });
  });

  // Clique nas fotos da galeria editorial
  const galleryFigures = Array.from(document.querySelectorAll('.gallery-figure'));
  const allGalleryItems = galleryFigures.map((fig) => ({
    src: fig.querySelector('img')?.getAttribute('src') || '',
    caption: fig.querySelector('figcaption')?.textContent?.trim() || 'Festivou Eventos',
  }));

  galleryFigures.forEach((fig, idx) => {
    fig.addEventListener('click', () => openLightbox(allGalleryItems, idx));
  });

  // Clique nas fotos do carrossel Instagram abre lightbox
  const carouselPhotos = Array.from(document.querySelectorAll('.ig-slide--photo'));
  const carouselItems = carouselPhotos.map((fig) => ({
    src: fig.querySelector('img')?.getAttribute('src') || '',
    caption: fig.dataset.caption || fig.querySelector('img')?.getAttribute('alt') || 'Festivou Eventos',
  }));
  carouselPhotos.forEach((fig, idx) => {
    fig.addEventListener('click', () => openLightbox(carouselItems, idx));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    renderLightboxItem();
  });
  lightboxNext?.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    renderLightboxItem();
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      setDrawer(false);
    } else if (lightbox && !lightbox.hidden && galleryItems.length > 1) {
      if (e.key === 'ArrowLeft') lightboxPrev?.click();
      if (e.key === 'ArrowRight') lightboxNext?.click();
    }
  });

  // --- 6. Máscara de Telefone Brasileiro ---
  const phoneInput = document.getElementById('qPhone');
  phoneInput?.addEventListener('input', (e) => {
    let digits = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (digits.length > 6) {
      digits = digits.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    } else if (digits.length > 2) {
      digits = digits.replace(/^(\d{2})(\d{0,5}).*/, '($1) $2');
    } else if (digits.length > 0) {
      digits = digits.replace(/^(\d{0,2}).*/, '($1');
    }
    e.target.value = digits;
  });

  // --- 7. Formulário de Orçamento (E-mail + Redirecionamento automático para WhatsApp) ---
  const quoteForm = document.getElementById('quoteForm');
  const submitBtn = document.getElementById('quoteSubmitBtn');
  const feedbackBox = document.getElementById('quoteFeedback');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const feedbackWaLink = document.getElementById('feedbackWaLink');
  const feedbackMailLink = document.getElementById('feedbackMailLink');

  function collectFormData() {
    const selectedStations = Array.from(stationCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    const data = {
      nome: document.getElementById('qName')?.value.trim() || '',
      telefone: document.getElementById('qPhone')?.value.trim() || '',
      email: document.getElementById('qEmail')?.value.trim() || '',
      tipoEvento: document.getElementById('qEventType')?.value || '',
      dataEvento: document.getElementById('qDate')?.value || '',
      cidade: document.getElementById('qCity')?.value.trim() || '',
      convidados: document.getElementById('qGuests')?.value.trim() || '',
      estacoes: selectedStations.length > 0 ? selectedStations.join(', ') : 'A definir / Quero recomendação',
      observacoes: document.getElementById('qNotes')?.value.trim() || 'Sem observações adicionais',
    };

    const dataFormatada = data.dataEvento
      ? data.dataEvento.split('-').reverse().join('/')
      : 'A definir';

    const waText = [
      'Olá, Festivou Eventos! Gostaria de solicitar um orçamento personalizado:',
      '',
      `*Nome:* ${data.nome}`,
      `*WhatsApp:* ${data.telefone}`,
      `*E-mail:* ${data.email}`,
      `*Tipo de evento:* ${data.tipoEvento}`,
      `*Data prevista:* ${dataFormatada}`,
      `*Cidade e local:* ${data.cidade}`,
      `*Convidados estimados:* ${data.convidados}`,
      `*Estações de interesse:* ${data.estacoes}`,
      `*Observações:* ${data.observacoes}`,
    ].join('\n');

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    const mailSubject = `Pedido de Orçamento: ${data.nome} (${dataFormatada})`;
    const mailUrl = `mailto:${EMAIL_DEST}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(waText.replace(/\*/g, ''))}`;

    return { data, dataFormatada, waUrl, mailUrl };
  }

  quoteForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!quoteForm.reportValidity()) return;

    const honey = quoteForm.querySelector('input[name="_honey"]')?.value;
    if (honey) return;

    const { data, dataFormatada, waUrl, mailUrl } = collectFormData();
    const originalLabel = submitBtn?.textContent || 'Enviar pedido de orçamento';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando e abrindo WhatsApp...';
    }

    if (feedbackWaLink) feedbackWaLink.href = waUrl;
    if (feedbackMailLink) feedbackMailLink.href = mailUrl;

    if (window.location.protocol === 'file:') {
      if (feedbackBox && feedbackTitle && feedbackText) {
        feedbackTitle.textContent = 'Redirecionando para o WhatsApp...';
        feedbackText.textContent =
          'Prévia local: estamos levando seus dados para o WhatsApp. No domínio publicado (festivou.com), o e-mail também é enviado automaticamente.';
        if (feedbackMailLink) feedbackMailLink.hidden = false;
        feedbackBox.hidden = false;
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
      window.location.assign(waUrl);
      return;
    }

    const emailPayload = JSON.stringify({
      _subject: `Novo Orçamento (${data.tipoEvento}): ${data.nome}`,
      _replyto: data.email,
      _template: 'table',
      Nome: data.nome,
      WhatsApp: data.telefone,
      Email: data.email,
      Evento: data.tipoEvento,
      Data: dataFormatada,
      Cidade_Local: data.cidade,
      Convidados: data.convidados,
      Estacoes: data.estacoes,
      Observacoes: data.observacoes,
    });

    let emailSent = false;
    try {
      const fetchPromise = fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: emailPayload,
      });

      const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve({ timedOut: true }), 3000));
      const result = await Promise.race([fetchPromise, timeoutPromise]);
      emailSent = Boolean(result && (result.timedOut || result.ok));

      if (!emailSent) {
        throw new Error('Falha no envio AJAX');
      }

      if (feedbackBox && feedbackTitle && feedbackText) {
        feedbackTitle.textContent = 'Pedido enviado! Abrindo seu WhatsApp...';
        feedbackText.textContent =
          'Seus dados já foram encaminhados para festivoueventos@gmail.com e estamos redirecionando para o WhatsApp. Se não abrir automaticamente, clique no botão abaixo:';
        if (feedbackMailLink) feedbackMailLink.hidden = true;
        feedbackBox.hidden = false;
      }
    } catch {
      if (feedbackBox && feedbackTitle && feedbackText) {
        feedbackTitle.textContent = 'Redirecionando para o WhatsApp...';
        feedbackText.textContent =
          'Estamos levando os detalhes do seu evento diretamente para o WhatsApp. Caso precise, você também pode enviar pelo aplicativo de e-mail abaixo:';
        if (feedbackMailLink) feedbackMailLink.hidden = false;
        feedbackBox.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }

    window.location.assign(waUrl);
  });

  // --- 8. Revelação suave ao rolar ---
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
