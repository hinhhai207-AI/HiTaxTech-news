/* ==========================================================================
   VECTO — News Admin CMS Logic (Articles & Categories)
   ========================================================================== */

(function () {
  'use strict';

  const PLACEMENT_LABELS = {
    hero: 'Tin nổi bật (Hero)',
    mostRead: 'Đọc nhiều nhất',
    grid: 'Lưới tin tức'
  };

  let allArticles = [];
  let allCategories = [];
  let activeTab = 'articles';
  let searchQuery = '';
  let placementFilter = 'all';
  let categoryFilter = 'all';
  let categorySearchQuery = '';
  let pendingConfirmAction = null;
  let toastTimer = null;

  // Theme Elements
  const themeToggleBtn = document.getElementById('themeToggle');
  const themeLabelEl = document.getElementById('themeLabel');

  // Navigation & Tabs
  const tabArticlesBtn = document.getElementById('tabArticlesBtn');
  const tabCategoriesBtn = document.getElementById('tabCategoriesBtn');
  const tabArticlesCountEl = document.getElementById('tabArticlesCount');
  const tabCategoriesCountEl = document.getElementById('tabCategoriesCount');
  const articlesPanelEl = document.getElementById('articlesPanel');
  const categoriesPanelEl = document.getElementById('categoriesPanel');
  const adminNavButtons = document.querySelectorAll('[data-admin-nav]');

  // Stats Elements
  const statTotalEl = document.getElementById('statTotal');
  const statHeroEl = document.getElementById('statHero');
  const statMostReadEl = document.getElementById('statMostRead');
  const statGridEl = document.getElementById('statGrid');

  // Article Toolbar Elements
  const searchInputEl = document.getElementById('searchInput');
  const filterPlacementEl = document.getElementById('filterPlacement');
  const filterCategoryEl = document.getElementById('filterCategory');
  const resetDefaultBtn = document.getElementById('resetDefaultBtn');
  const openCreateBtn = document.getElementById('openCreateBtn');

  // Article Table Elements
  const tableBodyEl = document.getElementById('articlesTableBody');
  const tableEmptyStateEl = document.getElementById('tableEmptyState');

  // Category Toolbar & Table Elements
  const categorySearchInputEl = document.getElementById('categorySearchInput');
  const openCategoryCreateBtn = document.getElementById('openCategoryCreateBtn');
  const resetCategoriesBtn = document.getElementById('resetCategoriesBtn');
  const categoriesTableBodyEl = document.getElementById('categoriesTableBody');
  const categoryEmptyStateEl = document.getElementById('categoryEmptyState');

  // Article Editor Modal Elements
  const editorModalEl = document.getElementById('editorModal');
  const editorModalTagEl = document.getElementById('editorModalTag');
  const editorModalTitleEl = document.getElementById('editorModalTitle');
  const editorCloseBtn = document.getElementById('editorCloseBtn');
  const editorCancelBtn = document.getElementById('editorCancelBtn');
  const articleFormEl = document.getElementById('articleForm');
  const formErrorEl = document.getElementById('formError');

  const articleIdEl = document.getElementById('articleId');
  const articleTitleEl = document.getElementById('articleTitle');
  const articleCategoryEl = document.getElementById('articleCategory');
  const articlePlacementEl = document.getElementById('articlePlacement');
  const articleAuthorEl = document.getElementById('articleAuthor');
  const articleDateEl = document.getElementById('articleDate');
  const articleReadTimeEl = document.getElementById('articleReadTime');
  const imagePresetEl = document.getElementById('imagePreset');
  const articleImageEl = document.getElementById('articleImage');
  const imageFileInputEl = document.getElementById('imageFileInput');
  const imagePreviewEl = document.getElementById('imagePreview');
  const articleExcerptEl = document.getElementById('articleExcerpt');
  const articleContentEl = document.getElementById('articleContent');

  // Category Modal Elements
  const categoryModalEl = document.getElementById('categoryModal');
  const categoryModalTagEl = document.getElementById('categoryModalTag');
  const categoryModalTitleEl = document.getElementById('categoryModalTitle');
  const categoryCloseBtn = document.getElementById('categoryCloseBtn');
  const categoryCancelBtn = document.getElementById('categoryCancelBtn');
  const categoryFormEl = document.getElementById('categoryForm');
  const categoryFormErrorEl = document.getElementById('categoryFormError');
  const categoryIdEl = document.getElementById('categoryId');
  const categoryNameEl = document.getElementById('categoryName');
  const categoryDescriptionEl = document.getElementById('categoryDescription');
  const categoryHiddenEl = document.getElementById('categoryHidden');

  // Preview Modal Elements
  const previewModalEl = document.getElementById('previewModal');
  const previewCategoryEl = document.getElementById('previewCategory');
  const previewBodyEl = document.getElementById('previewBody');
  const previewCloseBtn = document.getElementById('previewCloseBtn');

  // Confirm Modal Elements
  const confirmModalEl = document.getElementById('confirmModal');
  const confirmMessageEl = document.getElementById('confirmMessage');
  const confirmCancelBtn = document.getElementById('confirmCancelBtn');
  const confirmOkBtn = document.getElementById('confirmOkBtn');

  // Toast
  const toastEl = document.getElementById('adminToast');

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTodayVietnamese() {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    return `${day} Tháng ${month}, ${year}`;
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3000);
  }

  /* --------------------------------------------------------------------------
     Theme Management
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
        // Ignore storage errors
      }
    });
  }

  /* --------------------------------------------------------------------------
     Tab Switching
     -------------------------------------------------------------------------- */
  function switchTab(tabName) {
    activeTab = tabName === 'categories' ? 'categories' : 'articles';
    const isCategories = activeTab === 'categories';

    tabArticlesBtn.classList.toggle('is-active', !isCategories);
    tabArticlesBtn.setAttribute('aria-selected', String(!isCategories));
    tabCategoriesBtn.classList.toggle('is-active', isCategories);
    tabCategoriesBtn.setAttribute('aria-selected', String(isCategories));

    articlesPanelEl.classList.toggle('is-hidden', isCategories);
    categoriesPanelEl.classList.toggle('is-hidden', !isCategories);

    adminNavButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.adminNav === activeTab);
    });
  }

  /* --------------------------------------------------------------------------
     Dynamic Category Dropdowns & Counts
     -------------------------------------------------------------------------- */
  function syncCategorySelects() {
    const prevFilter = categoryFilter;
    const filterOptions = ['<option value="all">Tất cả chuyên mục</option>'].concat(
      allCategories.map(function (cat) {
        return `<option value="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</option>`;
      })
    );
    filterCategoryEl.innerHTML = filterOptions.join('');

    const stillExists =
      prevFilter === 'all' ||
      allCategories.some(function (cat) {
        return cat.name === prevFilter;
      });
    categoryFilter = stillExists ? prevFilter : 'all';
    filterCategoryEl.value = categoryFilter;

    const prevEditorCat = articleCategoryEl.value;
    articleCategoryEl.innerHTML = allCategories
      .map(function (cat) {
        return `<option value="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</option>`;
      })
      .join('');

    if (
      prevEditorCat &&
      allCategories.some(function (cat) {
        return cat.name === prevEditorCat;
      })
    ) {
      articleCategoryEl.value = prevEditorCat;
    } else if (allCategories.length > 0) {
      articleCategoryEl.value = allCategories[0].name;
    }
  }

  function renderStats() {
    const heroCount = allArticles.filter(function (a) {
      return a.placement === 'hero';
    }).length;
    const mostReadCount = allArticles.filter(function (a) {
      return a.placement === 'mostRead';
    }).length;
    const gridCount = allArticles.filter(function (a) {
      return a.placement === 'grid';
    }).length;

    statTotalEl.textContent = allArticles.length;
    statHeroEl.textContent = heroCount;
    statMostReadEl.textContent = mostReadCount;
    statGridEl.textContent = gridCount;
    tabArticlesCountEl.textContent = allArticles.length;
    tabCategoriesCountEl.textContent = allCategories.length;
  }

  /* --------------------------------------------------------------------------
     Articles Table Rendering
     -------------------------------------------------------------------------- */
  function getFilteredArticles() {
    const q = searchQuery.trim().toLowerCase();
    return allArticles.filter(function (article) {
      if (placementFilter !== 'all' && article.placement !== placementFilter) {
        return false;
      }
      if (categoryFilter !== 'all' && article.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = `${article.title} ${article.author || ''} ${article.excerpt || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderArticlesTable() {
    const filtered = getFilteredArticles();

    if (filtered.length === 0) {
      tableBodyEl.innerHTML = '';
      tableEmptyStateEl.classList.remove('is-hidden');
      return;
    }

    const hiddenCatNames = new Set(
      allCategories
        .filter(function (c) {
          return Boolean(c.hidden);
        })
        .map(function (c) {
          return c.name;
        })
    );

    tableEmptyStateEl.classList.add('is-hidden');
    tableBodyEl.innerHTML = filtered
      .map(function (article) {
        const placement = article.placement || 'grid';
        const placementLabel = PLACEMENT_LABELS[placement] || 'Lưới tin tức';
        const isCatHidden = hiddenCatNames.has(article.category);
        const hiddenBadge = isCatHidden ? '<span class="hidden-state-tag">Đang ẩn</span>' : '';
        return `
          <tr data-id="${escapeHtml(article.id)}">
            <td>
              <div class="row-article">
                <img
                  class="row-thumb"
                  src="${escapeHtml(article.image || 'assets/images/card-chip.svg')}"
                  alt="${escapeHtml(article.title)}"
                />
                <div>
                  <h3 class="row-title">${escapeHtml(article.title)}</h3>
                  <div class="row-meta">
                    ${escapeHtml(article.author || 'Ban biên tập VECTO')} · ${escapeHtml(article.readTime || '4 phút đọc')}
                  </div>
                </div>
              </div>
            </td>
            <td><span class="cat-pill">${escapeHtml(article.category)}</span>${hiddenBadge}</td>
            <td><span class="placement-pill placement-pill--${escapeHtml(placement)}">${escapeHtml(placementLabel)}</span></td>
            <td class="date-cell">${escapeHtml(article.date)}</td>
            <td class="col-actions">
              <div class="row-actions">
                <button type="button" class="action-btn" data-action="preview" data-id="${escapeHtml(article.id)}">Xem</button>
                <button type="button" class="action-btn" data-action="edit" data-id="${escapeHtml(article.id)}">Sửa</button>
                <button type="button" class="action-btn action-btn--delete" data-action="delete" data-id="${escapeHtml(article.id)}">Xóa</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  /* --------------------------------------------------------------------------
     Categories Table Rendering
     -------------------------------------------------------------------------- */
  function countArticlesInCategory(categoryName) {
    return allArticles.filter(function (a) {
      return a.category === categoryName;
    }).length;
  }

  function renderCategoriesTable() {
    const q = categorySearchQuery.trim().toLowerCase();
    const filtered = allCategories.filter(function (cat) {
      if (!q) return true;
      return `${cat.name} ${cat.description || ''}`.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      categoriesTableBodyEl.innerHTML = '';
      categoryEmptyStateEl.classList.remove('is-hidden');
      return;
    }

    categoryEmptyStateEl.classList.add('is-hidden');
    categoriesTableBodyEl.innerHTML = filtered
      .map(function (cat) {
        const count = countArticlesInCategory(cat.name);
        const isHidden = Boolean(cat.hidden);
        return `
          <tr data-cat-id="${escapeHtml(cat.id)}">
            <td>
              <span class="cat-pill">${escapeHtml(cat.name)}</span>
            </td>
            <td class="cat-desc-cell">
              ${escapeHtml(cat.description || 'Chưa có mô tả cho chuyên mục này.')}
            </td>
            <td>
              <span class="cat-count-badge">${count}</span>
            </td>
            <td>
              <label class="visibility-check-label ${isHidden ? 'is-hidden-cat' : ''}" title="${isHidden ? 'Bỏ chọn để hiện lại tin chuyên mục này' : 'Chọn để ẩn tin chuyên mục này khi tải trang bài viết'}">
                <input
                  type="checkbox"
                  class="visibility-checkbox"
                  data-cat-toggle="${escapeHtml(cat.id)}"
                  aria-label="Ẩn chuyên mục ${escapeHtml(cat.name)}"
                  ${isHidden ? 'checked' : ''}
                />
                <span>${isHidden ? 'Đang ẩn' : 'Đang hiện'}</span>
              </label>
            </td>
            <td class="col-actions">
              <div class="row-actions">
                <button type="button" class="action-btn" data-cat-action="edit" data-cat-id="${escapeHtml(cat.id)}">Sửa</button>
                <button type="button" class="action-btn action-btn--delete" data-cat-action="delete" data-cat-id="${escapeHtml(cat.id)}">Xóa</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function loadAndRender() {
    allArticles = window.VectoStore.getArticles();
    allCategories = window.VectoStore.getCategories();
    syncCategorySelects();
    renderStats();
    renderArticlesTable();
    renderCategoriesTable();
  }

  /* --------------------------------------------------------------------------
     Article Editor Modal (Create / Edit)
     -------------------------------------------------------------------------- */
  function populateImagePresets() {
    const options = window.VectoStore.IMAGE_PRESETS.map(function (preset) {
      return `<option value="${escapeHtml(preset.value)}">${escapeHtml(preset.label)}</option>`;
    });
    options.unshift('<option value="">-- Chọn ảnh minh họa có sẵn --</option>');
    imagePresetEl.innerHTML = options.join('');
  }

  function updateImagePreview(src) {
    imagePreviewEl.src = src || 'assets/images/card-chip.svg';
  }

  function openEditor(article) {
    formErrorEl.classList.add('is-hidden');
    formErrorEl.textContent = '';
    syncCategorySelects();

    if (article) {
      editorModalTagEl.textContent = 'CHỈNH SỬA BÀI VIẾT';
      editorModalTitleEl.textContent = 'Cập nhật tin tức';
      articleIdEl.value = article.id;
      articleTitleEl.value = article.title || '';
      articleCategoryEl.value = article.category || (allCategories[0] ? allCategories[0].name : '');
      articlePlacementEl.value = article.placement || 'grid';
      articleAuthorEl.value = article.author || '';
      articleDateEl.value = article.date || formatTodayVietnamese();
      articleReadTimeEl.value = article.readTime || '4 phút đọc';
      articleImageEl.value = article.image || 'assets/images/card-chip.svg';
      imagePresetEl.value = window.VectoStore.IMAGE_PRESETS.some(function (p) {
        return p.value === article.image;
      })
        ? article.image
        : '';
      updateImagePreview(article.image);
      articleExcerptEl.value = article.excerpt || '';
      articleContentEl.value = Array.isArray(article.content) ? article.content.join('\n\n') : article.content || '';
    } else {
      editorModalTagEl.textContent = 'BÀI VIẾT MỚI';
      editorModalTitleEl.textContent = 'Thêm tin tức mới';
      articleFormEl.reset();
      articleIdEl.value = '';
      if (allCategories.length > 0) {
        articleCategoryEl.value = allCategories[0].name;
      }
      articlePlacementEl.value = 'grid';
      articleAuthorEl.value = 'Ban biên tập VECTO';
      articleDateEl.value = formatTodayVietnamese();
      articleReadTimeEl.value = '5 phút đọc';
      articleImageEl.value = 'assets/images/card-chip.svg';
      imagePresetEl.value = 'assets/images/card-chip.svg';
      updateImagePreview('assets/images/card-chip.svg');
    }

    editorModalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    articleTitleEl.focus();
  }

  function closeEditor() {
    editorModalEl.hidden = true;
    document.body.style.overflow = '';
  }

  function handleFormSubmit(event) {
    event.preventDefault();

    const title = articleTitleEl.value.trim();
    const excerpt = articleExcerptEl.value.trim();
    const contentRaw = articleContentEl.value.trim();

    if (!title || !excerpt || !contentRaw) {
      formErrorEl.textContent = 'Vui lòng nhập đầy đủ Tiêu đề, Tóm tắt ngắn và Nội dung chi tiết.';
      formErrorEl.classList.remove('is-hidden');
      return;
    }

    const isEditing = Boolean(articleIdEl.value);
    const result = window.VectoStore.upsertArticle({
      id: articleIdEl.value || undefined,
      title: title,
      category: articleCategoryEl.value,
      placement: articlePlacementEl.value,
      author: articleAuthorEl.value.trim() || 'Ban biên tập VECTO',
      date: articleDateEl.value.trim() || formatTodayVietnamese(),
      readTime: articleReadTimeEl.value.trim() || '4 phút đọc',
      image: articleImageEl.value.trim() || 'assets/images/card-chip.svg',
      imageAlt: title,
      excerpt: excerpt,
      content: contentRaw
    });

    if (!result.ok) {
      formErrorEl.textContent = 'Không thể lưu bài viết (có thể ảnh tải lên quá lớn cho bộ nhớ trình duyệt).';
      formErrorEl.classList.remove('is-hidden');
      return;
    }

    closeEditor();
    loadAndRender();
    showToast(isEditing ? 'Đã cập nhật bài viết thành công.' : 'Đã thêm bài viết mới thành công.');
  }

  /* --------------------------------------------------------------------------
     Category Editor Modal (Create / Edit)
     -------------------------------------------------------------------------- */
  function openCategoryModal(category) {
    categoryFormErrorEl.classList.add('is-hidden');
    categoryFormErrorEl.textContent = '';

    if (category) {
      categoryModalTagEl.textContent = 'CHỈNH SỬA CHUYÊN MỤC';
      categoryModalTitleEl.textContent = 'Cập nhật chuyên mục';
      categoryIdEl.value = category.id;
      categoryNameEl.value = category.name || '';
      categoryDescriptionEl.value = category.description || '';
      categoryHiddenEl.checked = Boolean(category.hidden);
    } else {
      categoryModalTagEl.textContent = 'CHUYÊN MỤC MỚI';
      categoryModalTitleEl.textContent = 'Thêm chuyên mục mới';
      categoryFormEl.reset();
      categoryIdEl.value = '';
      categoryHiddenEl.checked = false;
    }

    categoryModalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    categoryNameEl.focus();
  }

  function closeCategoryModal() {
    categoryModalEl.hidden = true;
    document.body.style.overflow = '';
  }

  function handleCategorySubmit(event) {
    event.preventDefault();

    const name = categoryNameEl.value.trim();
    const description = categoryDescriptionEl.value.trim();
    const isEditing = Boolean(categoryIdEl.value);

    const result = window.VectoStore.upsertCategory({
      id: categoryIdEl.value || undefined,
      name: name,
      description: description,
      hidden: Boolean(categoryHiddenEl.checked)
    });

    if (!result.ok) {
      categoryFormErrorEl.textContent = result.error || 'Không thể lưu chuyên mục.';
      categoryFormErrorEl.classList.remove('is-hidden');
      return;
    }

    closeCategoryModal();
    loadAndRender();

    if (result.renamedFrom) {
      showToast(`Đã đổi tên chuyên mục thành "${result.category.name}" và đồng bộ các bài viết liên quan.`);
    } else {
      showToast(isEditing ? 'Đã cập nhật chuyên mục thành công.' : 'Đã thêm chuyên mục mới thành công.');
    }
  }

  /* --------------------------------------------------------------------------
     Preview & Confirm Modals
     -------------------------------------------------------------------------- */
  function openPreview(articleId) {
    const article = allArticles.find(function (a) {
      return a.id === articleId;
    });
    if (!article) return;

    previewCategoryEl.textContent = article.category;
    const paragraphs = (article.content || [])
      .map(function (p) {
        return `<p>${escapeHtml(p)}</p>`;
      })
      .join('');

    previewBodyEl.innerHTML = `
      <h2 id="previewTitle" class="modal-title">${escapeHtml(article.title)}</h2>
      <div class="modal-meta">
        <span class="byline-author">${escapeHtml(article.author || 'Ban biên tập VECTO')}</span>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(article.date)}</span>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(article.readTime || '4 phút đọc')}</span>
      </div>
      <img class="modal-hero-img" src="${escapeHtml(article.image || 'assets/images/card-chip.svg')}" alt="${escapeHtml(article.title)}" />
      <p class="modal-lead">${escapeHtml(article.excerpt)}</p>
      <div class="modal-content">${paragraphs}</div>
    `;

    previewModalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    previewCloseBtn.focus();
  }

  function closePreview() {
    previewModalEl.hidden = true;
    document.body.style.overflow = '';
  }

  function openConfirm(message, onConfirm) {
    confirmMessageEl.textContent = message;
    pendingConfirmAction = onConfirm;
    confirmModalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    confirmOkBtn.focus();
  }

  function closeConfirm() {
    confirmModalEl.hidden = true;
    document.body.style.overflow = '';
    pendingConfirmAction = null;
  }

  /* --------------------------------------------------------------------------
     Event Wiring
     -------------------------------------------------------------------------- */
  function initEvents() {
    tabArticlesBtn.addEventListener('click', function () {
      switchTab('articles');
    });
    tabCategoriesBtn.addEventListener('click', function () {
      switchTab('categories');
    });

    adminNavButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.dataset.adminNav);
      });
    });

    openCreateBtn.addEventListener('click', function () {
      openEditor(null);
    });

    editorCloseBtn.addEventListener('click', closeEditor);
    editorCancelBtn.addEventListener('click', closeEditor);
    articleFormEl.addEventListener('submit', handleFormSubmit);

    openCategoryCreateBtn.addEventListener('click', function () {
      openCategoryModal(null);
    });
    categoryCloseBtn.addEventListener('click', closeCategoryModal);
    categoryCancelBtn.addEventListener('click', closeCategoryModal);
    categoryFormEl.addEventListener('submit', handleCategorySubmit);

    imagePresetEl.addEventListener('change', function () {
      if (imagePresetEl.value) {
        articleImageEl.value = imagePresetEl.value;
        updateImagePreview(imagePresetEl.value);
      }
    });

    articleImageEl.addEventListener('input', function () {
      updateImagePreview(articleImageEl.value.trim());
    });

    imageFileInputEl.addEventListener('change', function () {
      const file = imageFileInputEl.files && imageFileInputEl.files[0];
      if (!file) return;
      if (file.size > 1.5 * 1024 * 1024) {
        formErrorEl.textContent = 'Vui lòng chọn ảnh có dung lượng dưới 1.5 MB.';
        formErrorEl.classList.remove('is-hidden');
        imageFileInputEl.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = function (e) {
        const dataUrl = String(e.target && e.target.result ? e.target.result : '');
        articleImageEl.value = dataUrl;
        imagePresetEl.value = '';
        updateImagePreview(dataUrl);
      };
      reader.readAsDataURL(file);
    });

    searchInputEl.addEventListener('input', function () {
      searchQuery = searchInputEl.value;
      renderArticlesTable();
    });

    filterPlacementEl.addEventListener('change', function () {
      placementFilter = filterPlacementEl.value;
      renderArticlesTable();
    });

    filterCategoryEl.addEventListener('change', function () {
      categoryFilter = filterCategoryEl.value;
      renderArticlesTable();
    });

    categorySearchInputEl.addEventListener('input', function () {
      categorySearchQuery = categorySearchInputEl.value;
      renderCategoriesTable();
    });

    resetDefaultBtn.addEventListener('click', function () {
      openConfirm(
        'Khôi phục toàn bộ danh sách bài viết mẫu ban đầu? Các bài viết bạn đã thêm hoặc chỉnh sửa sẽ bị thay thế.',
        function () {
          window.VectoStore.resetArticles();
          loadAndRender();
          showToast('Đã khôi phục danh sách bài viết mặc định.');
        }
      );
    });

    resetCategoriesBtn.addEventListener('click', function () {
      openConfirm(
        'Khôi phục danh sách chuyên mục mặc định ban đầu?',
        function () {
          window.VectoStore.resetCategories();
          loadAndRender();
          showToast('Đã khôi phục danh sách chuyên mục mặc định.');
        }
      );
    });

    tableBodyEl.addEventListener('click', function (event) {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      const article = allArticles.find(function (a) {
        return a.id === id;
      });
      if (!article) return;

      if (action === 'preview') {
        openPreview(id);
      } else if (action === 'edit') {
        openEditor(article);
      } else if (action === 'delete') {
        openConfirm(`Bạn có chắc chắn muốn xóa bài viết "${article.title}" không?`, function () {
          window.VectoStore.deleteArticle(id);
          loadAndRender();
          showToast('Đã xóa bài viết.');
        });
      }
    });

    categoriesTableBodyEl.addEventListener('change', function (event) {
      const checkbox = event.target.closest('input[data-cat-toggle]');
      if (!checkbox) return;
      const catId = checkbox.dataset.catToggle;
      const isHidden = Boolean(checkbox.checked);
      const res = window.VectoStore.setCategoryHidden(catId, isHidden);
      if (!res.ok) {
        showToast(res.error || 'Không thể cập nhật trạng thái chuyên mục.');
        loadAndRender();
        return;
      }
      loadAndRender();
      showToast(
        isHidden
          ? `Đã ẩn tin chuyên mục "${res.category.name}" trên trang bài viết.`
          : `Đã hiện tin chuyên mục "${res.category.name}" trên trang bài viết.`
      );
    });

    categoriesTableBodyEl.addEventListener('click', function (event) {
      const btn = event.target.closest('button[data-cat-action]');
      if (!btn) return;
      const action = btn.dataset.catAction;
      const catId = btn.dataset.catId;
      const category = allCategories.find(function (c) {
        return c.id === catId;
      });
      if (!category) return;

      if (action === 'edit') {
        openCategoryModal(category);
      } else if (action === 'delete') {
        if (allCategories.length <= 1) {
          showToast('Cần giữ lại ít nhất một chuyên mục.');
          return;
        }
        const articleCount = countArticlesInCategory(category.name);
        const fallbackCat = allCategories.find(function (c) {
          return c.id !== catId;
        });
        const extraNote =
          articleCount > 0 && fallbackCat
            ? ` ${articleCount} bài viết trong chuyên mục này sẽ được chuyển sang "${fallbackCat.name}".`
            : '';

        openConfirm(
          `Bạn có chắc chắn muốn xóa chuyên mục "${category.name}" không?${extraNote}`,
          function () {
            const res = window.VectoStore.deleteCategory(catId);
            if (!res.ok) {
              showToast(res.error || 'Không thể xóa chuyên mục.');
              return;
            }
            loadAndRender();
            showToast(`Đã xóa chuyên mục "${category.name}".`);
          }
        );
      }
    });

    previewCloseBtn.addEventListener('click', closePreview);
    previewModalEl.addEventListener('click', function (event) {
      if (event.target === previewModalEl) closePreview();
    });

    editorModalEl.addEventListener('click', function (event) {
      if (event.target === editorModalEl) closeEditor();
    });

    categoryModalEl.addEventListener('click', function (event) {
      if (event.target === categoryModalEl) closeCategoryModal();
    });

    confirmCancelBtn.addEventListener('click', closeConfirm);
    confirmOkBtn.addEventListener('click', function () {
      const action = pendingConfirmAction;
      closeConfirm();
      if (typeof action === 'function') action();
    });
    confirmModalEl.addEventListener('click', function (event) {
      if (event.target === confirmModalEl) closeConfirm();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (!confirmModalEl.hidden) closeConfirm();
      else if (!previewModalEl.hidden) closePreview();
      else if (!categoryModalEl.hidden) closeCategoryModal();
      else if (!editorModalEl.hidden) closeEditor();
    });

    window.addEventListener('storage', function (event) {
      if (
        event.key === window.VectoStore.STORAGE_KEY ||
        event.key === window.VectoStore.CATEGORY_STORAGE_KEY
      ) {
        loadAndRender();
      }
      if (event.key === 'vecto-theme' && event.newValue) {
        syncThemeUI(event.newValue);
      }
    });
  }

  initTheme();
  populateImagePresets();
  loadAndRender();
  initEvents();
})();
