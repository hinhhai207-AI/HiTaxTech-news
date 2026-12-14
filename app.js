/* ==========================================================================
   VECTO — Interactive Tech & AI News Portal
   ========================================================================== */

(function () {
  'use strict';

  let activeCategory = 'all';
  let currentSections = { all: [], hero: null, mostRead: [], grid: [] };

  // DOM Elements
  const heroArticleEl = document.getElementById('heroArticle');
  const mostReadListEl = document.getElementById('mostReadList');
  const newsGridEl = document.getElementById('newsGrid');
  const articleCountEl = document.getElementById('articleCount');
  const gridHeadingEl = document.getElementById('gridHeading');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  const categoryMenuEl = document.getElementById('categoryMenu');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNavEl = document.getElementById('mainNav');

  // Theme Elements
  const themeToggleBtn = document.getElementById('themeToggle');
  const themeLabelEl = document.getElementById('themeLabel');

  // Modal Elements
  const modalBackdropEl = document.getElementById('articleModal');
  const modalCategoryEl = document.getElementById('modalCategory');
  const modalBodyEl = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* --------------------------------------------------------------------------
     Theme Management (Light White/Dark Blue <-> Dark Mode)
     -------------------------------------------------------------------------- */
  function syncThemeUI(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    themeLabelEl.textContent = isDark ? 'Sáng' : 'Tối';
    themeToggleBtn.setAttribute(
      'title',
      isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối (Dark mode)'
    );
  }

  function initTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    syncThemeUI(current);

    themeToggleBtn.addEventListener('click', function () {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      syncThemeUI(nextTheme);
      try {
        localStorage.setItem('vecto-theme', nextTheme);
      } catch (e) {
        // Ignore storage restrictions
      }
    });
  }

  /* --------------------------------------------------------------------------
     Render Functions (Backed by VectoStore)
     -------------------------------------------------------------------------- */
  function renderHero() {
    const hero = currentSections.hero;
    if (!hero) {
      heroArticleEl.innerHTML = `
        <div class="empty-state">
          Chưa có bài viết nổi bật. Hãy thêm bài viết từ trang <a href="admin.html" style="text-decoration:underline;font-weight:600;">Quản trị</a>.
        </div>
      `;
      heroArticleEl.onclick = null;
      heroArticleEl.onkeydown = null;
      return;
    }

    heroArticleEl.innerHTML = `
      <div class="media-frame hero-media">
        <img src="${escapeHtml(hero.image)}" alt="${escapeHtml(hero.imageAlt || hero.title)}" />
      </div>
      <div class="hero-meta-top">
        <span class="category-badge">${escapeHtml(hero.category)}</span>
        <span class="featured-label">Tiêu điểm</span>
      </div>
      <h1 class="hero-title">${escapeHtml(hero.title)}</h1>
      <p class="hero-excerpt">${escapeHtml(hero.excerpt)}</p>
      <div class="article-byline">
        <span class="byline-author">${escapeHtml(hero.author || 'Ban biên tập VECTO')}</span>
        <span class="byline-dot" aria-hidden="true">·</span>
        <span>${escapeHtml(hero.date)}</span>
        <span class="byline-dot" aria-hidden="true">·</span>
        <span>${escapeHtml(hero.readTime || '4 phút đọc')}</span>
      </div>
    `;

    heroArticleEl.onclick = function () {
      openArticleModal(hero.id);
    };
    heroArticleEl.onkeydown = function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openArticleModal(hero.id);
      }
    };
  }

  function renderMostRead() {
    const items = currentSections.mostRead;
    if (!items || items.length === 0) {
      mostReadListEl.innerHTML = `
        <li class="most-read-item" style="padding: 20px 0; color: var(--text-muted); font-size: 0.9rem;">
          Chưa có bài viết trong mục Đọc nhiều nhất.
        </li>
      `;
      return;
    }

    mostReadListEl.innerHTML = items
      .map(function (item) {
        return `
          <li class="most-read-item">
            <button type="button" class="most-read-trigger" data-article-id="${escapeHtml(item.id)}">
              <span class="most-read-rank">${escapeHtml(item.rank)}</span>
              <span>
                <span class="most-read-cat">${escapeHtml(item.category)}</span>
                <h3 class="most-read-headline">${escapeHtml(item.title)}</h3>
                <span class="most-read-meta">
                  <span>${escapeHtml(item.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(item.readTime || '4 phút đọc')}</span>
                </span>
              </span>
            </button>
          </li>
        `;
      })
      .join('');
  }

  function renderGrid(category) {
    const gridPool = currentSections.grid;
    const filtered =
      category === 'all'
        ? gridPool
        : gridPool.filter(function (article) {
            return article.category === category;
          });

    gridHeadingEl.textContent = category === 'all' ? 'Tin tức mới nhất' : category;
    articleCountEl.textContent = `${filtered.length} bài viết`;

    if (category === 'all') {
      resetFilterBtn.classList.add('is-hidden');
    } else {
      resetFilterBtn.classList.remove('is-hidden');
    }

    if (filtered.length === 0) {
      newsGridEl.innerHTML = `
        <div class="empty-state">
          Chưa có bài viết nào trong chuyên mục này. Bạn có thể thêm bài viết mới tại trang <a href="admin.html" style="text-decoration:underline;font-weight:600;">Quản trị tin tức</a>.
        </div>
      `;
      return;
    }

    newsGridEl.innerHTML = filtered
      .map(function (article) {
        return `
          <article class="news-card" tabindex="0" role="button" data-article-id="${escapeHtml(article.id)}" aria-label="${escapeHtml(article.title)}">
            <div class="media-frame card-media">
              <img src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt || article.title)}" loading="lazy" />
            </div>
            <div class="card-body">
              <span class="card-category">${escapeHtml(article.category)}</span>
              <h3 class="card-title">${escapeHtml(article.title)}</h3>
              <div class="card-footer">
                <time class="card-date">${escapeHtml(article.date)}</time>
                <span class="card-read-link" aria-hidden="true">Đọc tiếp →</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCategoryMenu() {
    const categories = window.VectoStore.getVisibleCategories();
    const exists =
      activeCategory === 'all' ||
      categories.some(function (cat) {
        return cat.name === activeCategory;
      });
    if (!exists) {
      activeCategory = 'all';
    }

    const items = [
      `<li><button class="nav-link ${activeCategory === 'all' ? 'is-active' : ''}" data-category="all" type="button">Tất cả</button></li>`
    ].concat(
      categories.map(function (cat) {
        const isActive = activeCategory === cat.name ? 'is-active' : '';
        return `<li><button class="nav-link ${isActive}" data-category="${escapeHtml(cat.name)}" type="button">${escapeHtml(cat.name)}</button></li>`;
      })
    );

    categoryMenuEl.innerHTML = items.join('');
  }

  function refreshAll() {
    renderCategoryMenu();
    currentSections = window.VectoStore.getHomepageSections();
    renderHero();
    renderMostRead();
    renderGrid(activeCategory);
  }

  /* --------------------------------------------------------------------------
     Category Navigation & Interactions
     -------------------------------------------------------------------------- */
  function setCategory(category) {
    activeCategory = category;

    const navButtons = categoryMenuEl.querySelectorAll('.nav-link');
    navButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.category === category);
    });

    renderGrid(category);

    if (mainNavEl.classList.contains('is-open')) {
      mainNavEl.classList.remove('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function initNavigation() {
    categoryMenuEl.addEventListener('click', function (event) {
      const btn = event.target.closest('.nav-link');
      if (!btn) return;
      setCategory(btn.dataset.category);
    });

    resetFilterBtn.addEventListener('click', function () {
      setCategory('all');
    });

    const brandLink = document.querySelector('.brand');
    if (brandLink) {
      brandLink.addEventListener('click', function () {
        setCategory('all');
      });
    }

    mobileMenuBtn.addEventListener('click', function () {
      const isOpen = mainNavEl.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* --------------------------------------------------------------------------
     Article Reader Modal
     -------------------------------------------------------------------------- */
  function openArticleModal(articleId) {
    const article = currentSections.all.find(function (item) {
      return item.id === articleId;
    });
    if (!article) return;

    modalCategoryEl.textContent = article.category;

    const imageMarkup = article.image
      ? `<img class="modal-hero-img" src="${escapeHtml(article.image)}" alt="${escapeHtml(article.imageAlt || article.title)}" />`
      : '';

    const paragraphs = (article.content || [])
      .map(function (p) {
        return `<p>${escapeHtml(p)}</p>`;
      })
      .join('');

    modalBodyEl.innerHTML = `
      <h2 id="modalTitle" class="modal-title">${escapeHtml(article.title)}</h2>
      <div class="modal-meta">
        <span class="byline-author">${escapeHtml(article.author || 'Ban biên tập VECTO')}</span>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(article.date)}</span>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(article.readTime || '4 phút đọc')}</span>
      </div>
      ${imageMarkup}
      <p class="modal-lead">${escapeHtml(article.excerpt)}</p>
      <div class="modal-content">${paragraphs}</div>
    `;

    modalBackdropEl.hidden = false;
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  }

  function closeArticleModal() {
    modalBackdropEl.hidden = true;
    document.body.style.overflow = '';
  }

  function initArticleTriggers() {
    mostReadListEl.addEventListener('click', function (event) {
      const trigger = event.target.closest('.most-read-trigger');
      if (!trigger) return;
      openArticleModal(trigger.dataset.articleId);
    });

    newsGridEl.addEventListener('click', function (event) {
      const card = event.target.closest('.news-card');
      if (!card) return;
      openArticleModal(card.dataset.articleId);
    });

    newsGridEl.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const card = event.target.closest('.news-card');
      if (!card) return;
      event.preventDefault();
      openArticleModal(card.dataset.articleId);
    });

    modalCloseBtn.addEventListener('click', closeArticleModal);

    modalBackdropEl.addEventListener('click', function (event) {
      if (event.target === modalBackdropEl) {
        closeArticleModal();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !modalBackdropEl.hidden) {
        closeArticleModal();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Cross-Tab Sync & Initialize
     -------------------------------------------------------------------------- */
  window.addEventListener('storage', function (event) {
    if (
      event.key === window.VectoStore.STORAGE_KEY ||
      event.key === window.VectoStore.CATEGORY_STORAGE_KEY
    ) {
      refreshAll();
    }
    if (event.key === 'vecto-theme' && event.newValue) {
      syncThemeUI(event.newValue);
    }
  });

  initTheme();
  refreshAll();
  initNavigation();
  initArticleTriggers();
})();
