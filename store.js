/* ==========================================================================
   VECTO — Shared News Data Store (localStorage-backed CRUD)
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'vecto-news-store-v1';
  const CATEGORY_STORAGE_KEY = 'vecto-categories-store-v1';

  const DEFAULT_CATEGORIES = [
    {
      id: 'cat-ai',
      name: 'Trí tuệ nhân tạo',
      description: 'Mô hình nền tảng, suy luận AI, tác nhân tự hành và ứng dụng.',
      hidden: false
    },
    {
      id: 'cat-chip',
      name: 'Phần cứng & Chip',
      description: 'Kiến trúc GPU, chip quang tử, bộ nhớ HBM và bán dẫn thế hệ mới.',
      hidden: false
    },
    {
      id: 'cat-security',
      name: 'An ninh mạng',
      description: 'Mã hóa hậu lượng tử, bảo mật Zero-Trust và phòng thủ tự động.',
      hidden: false
    },
    {
      id: 'cat-robotics',
      name: 'Robotics',
      description: 'Robot hình người, điều khiển vận động và thị giác máy.',
      hidden: false
    },
    {
      id: 'cat-science',
      name: 'Khoa học số',
      description: 'Mô phỏng phân tử, vật liệu mới và điện toán khoa học.',
      hidden: false
    }
  ];

  const IMAGE_PRESETS = [
    { label: 'Mạng nơ-ron & Suy luận AI (Hero)', value: 'assets/images/hero-ai.svg' },
    { label: 'Chip quang tử & Bán dẫn', value: 'assets/images/card-chip.svg' },
    { label: 'Robotics & Cánh tay cơ khí', value: 'assets/images/card-robotics.svg' },
    { label: 'An ninh mạng & Mã hóa', value: 'assets/images/card-security.svg' },
    { label: 'Trung tâm dữ liệu xanh', value: 'assets/images/card-datacenter.svg' },
    { label: 'AI cục bộ trên thiết bị', value: 'assets/images/card-edge-ai.svg' },
    { label: 'Khoa học số & Phân tử', value: 'assets/images/card-science.svg' }
  ];

  const DEFAULT_ARTICLES = [
    {
      id: 'hero-reasoning-models',
      placement: 'hero',
      category: 'Trí tuệ nhân tạo',
      title: 'Kỷ nguyên mô hình suy luận đa bước: Khi AI biết tự kiểm chứng trước khi trả lời',
      excerpt:
        'Thay vì phản hồi tức thì dựa trên xác suất từ tiếp theo, thế hệ mô hình nền tảng mới dành thời gian "suy nghĩ" có cấu trúc, giảm đáng kể ảo giác và mở ra đột phá trong lập trình lẫn nghiên cứu khoa học.',
      author: 'Minh Khôi',
      date: '14 Tháng 12, 2026',
      readTime: '6 phút đọc',
      image: 'assets/images/hero-ai.svg',
      imageAlt: 'Minh họa tối giản mạng nơ-ron suy luận đa tầng bằng hai tông màu trắng và xanh dương đậm',
      content: [
        'Trong suốt ba năm qua, cuộc đua trí tuệ nhân tạo chủ yếu xoay quanh việc mở rộng kích thước tham số và khối lượng dữ liệu huấn luyện trước (pre-training). Tuy nhiên, bước sang giai đoạn cuối năm 2026, trọng tâm của các phòng thí nghiệm hàng đầu đã chuyển dịch rõ rệt sang tối ưu hóa năng lực suy luận tại thời điểm suy diễn (inference-time compute).',
        'Khác với kiến trúc phản xạ nhanh truyền thống, các mô hình suy luận mới phân rã bài toán phức tạp thành chuỗi giả thuyết nhỏ, tự đối chiếu mâu thuẫn logic và thử nghiệm nhiều nhánh giải pháp trong không gian nháp nội bộ trước khi xuất kết quả cuối cùng.',
        'Thử nghiệm thực tế tại nhiều đội ngũ kỹ thuật phần mềm cho thấy tỷ lệ giải quyết đúng các lỗi hệ thống phân tán và bài toán tối ưu thuật toán tăng gần gấp đôi, trong khi chi phí vận hành vẫn được giữ ở mức hợp lý nhờ kỹ thuật chưng cất tri thức.',
        'Giới chuyên gia nhận định đây là nền tảng quan trọng để các tác nhân AI (AI Agents) bước ra khỏi môi trường thử nghiệm, đảm nhận các quy trình kỹ thuật dài hơi với độ tin cậy cao hơn.'
      ]
    },
    {
      id: 'mr-1',
      placement: 'mostRead',
      category: 'Trí tuệ nhân tạo',
      title: 'Vì sao các doanh nghiệp đang dịch chuyển sang mô hình AI nhỏ gọn chạy nội bộ?',
      date: '14/12/2026',
      readTime: '4 phút đọc',
      author: 'Lan Phương',
      image: 'assets/images/card-edge-ai.svg',
      imageAlt: 'Mô hình AI nhỏ gọn chạy nội bộ',
      excerpt:
        'Bảo mật dữ liệu, độ trễ thấp và chi phí dự đoán được đang biến các mô hình 7B–14B tối ưu hóa thành lựa chọn ưu tiên trong doanh nghiệp.',
      content: [
        'Không phải tác vụ nào cũng cần đến những siêu mô hình hàng trăm tỷ tham số trên đám mây. Ngày càng nhiều tổ chức tài chính, y tế và sản xuất lựa chọn triển khai các mô hình ngôn ngữ nhỏ (SLM) trực tiếp trên hạ tầng riêng.',
        'Nhờ các kỹ thuật lượng tử hóa 4-bit và tinh chỉnh chuyên biệt theo ngữ cảnh ngành, những mô hình này đạt độ chính xác tương đương hệ thống lớn trong phạm vi nghiệp vụ hẹp, đồng thời đảm bảo dữ liệu nhạy cảm không bao giờ rời khỏi mạng nội bộ.'
      ]
    },
    {
      id: 'mr-2',
      placement: 'mostRead',
      category: 'Phần cứng & Chip',
      title: 'Kiến trúc bộ nhớ băng thông cao HBM4 định hình lại đường đua GPU năm 2027',
      date: '13/12/2026',
      readTime: '5 phút đọc',
      author: 'Quốc Bảo',
      image: 'assets/images/card-chip.svg',
      imageAlt: 'Kiến trúc bộ nhớ băng thông cao HBM4',
      excerpt:
        'Nút thắt cổ chai lớn nhất của huấn luyện AI không còn nằm ở sức mạnh tính toán thuần túy mà nằm ở tốc độ truyền dữ liệu vào nhân xử lý.',
      content: [
        'Khi số lượng lõi tensor tăng theo cấp số nhân, tốc độ nạp trọng số từ bộ nhớ trở thành yếu tố quyết định hiệu suất thực tế của toàn cụm máy chủ AI.',
        'Chuẩn bộ nhớ HBM4 với giao diện 2048-bit và công nghệ đóng gói 3D tiên tiến hứa hẹn nâng băng thông lên một nấc thang mới, đồng thời cắt giảm đáng kể lượng điện năng tiêu thụ trên mỗi terabyte truyền tải.'
      ]
    },
    {
      id: 'mr-3',
      placement: 'mostRead',
      category: 'An ninh mạng',
      title: 'Chuẩn mã hóa hậu lượng tử bắt đầu được triển khai đồng loạt trên trình duyệt',
      date: '12/12/2026',
      readTime: '4 phút đọc',
      author: 'Hải Đăng',
      image: 'assets/images/card-security.svg',
      imageAlt: 'Chuẩn mã hóa hậu lượng tử',
      excerpt:
        'Các thuật toán trao đổi khóa lai ghép giúp bảo vệ dữ liệu truyền tải hôm nay trước nguy cơ giải mã từ máy tính lượng tử trong tương lai.',
      content: [
        'Thuật ngữ "thu thập trước, giải mã sau" từ lâu là nỗi lo của các chuyên gia bảo mật đối với dữ liệu lưu trữ dài hạn.',
        'Việc tích hợp cơ chế trao đổi khóa dựa trên mạng tinh thể (lattice-based cryptography) ngay trong tầng TLS mặc định giúp người dùng phổ thông được bảo vệ âm thầm mà không làm chậm tốc độ tải trang.'
      ]
    },
    {
      id: 'grid-chip',
      placement: 'grid',
      category: 'Phần cứng & Chip',
      title: 'Chip quang tử thế hệ mới rút ngắn 60% độ trễ suy diễn cho cụm máy chủ AI',
      date: '14 Tháng 12, 2026',
      readTime: '5 phút đọc',
      author: 'Quốc Bảo',
      image: 'assets/images/card-chip.svg',
      imageAlt: 'Minh họa vi mạch bán dẫn và kết nối quang tử tối giản',
      excerpt:
        'Sử dụng xung ánh sáng thay cho tín hiệu đồng truyền thống giúp truyền dữ liệu liên chip gần như không sinh nhiệt.',
      content: [
        'Thay thế dây dẫn đồng bằng ống dẫn sóng quang học trực tiếp trên tấm silicon đang bước từ phòng thí nghiệm ra dây chuyền thương mại.',
        'Trong các bài đo chuẩn suy diễn mô hình ngôn ngữ lớn, kết nối quang tử giúp giảm 60% độ trễ đồng bộ giữa các nút xử lý, mở đường cho các cụm tính toán quy mô lớn tiêu thụ ít điện năng hơn.'
      ]
    },
    {
      id: 'grid-robotics',
      placement: 'grid',
      category: 'Robotics',
      title: 'Robot hình người học thao tác tinh vi chỉ qua 10 phút quan sát video',
      date: '13 Tháng 12, 2026',
      readTime: '4 phút đọc',
      author: 'Thanh Tùng',
      image: 'assets/images/card-robotics.svg',
      imageAlt: 'Minh họa cánh tay robot chính xác với hình học tối giản',
      excerpt:
        'Mô hình thị giác - hành động mới cho phép robot khái quát hóa chuyển động bàn tay với vật thể chưa từng tiếp xúc.',
      content: [
        'Trước đây, để một cánh tay robot biết gấp vải hay sắp xếp linh kiện điện tử đòi hỏi hàng nghìn giờ lập trình quỹ đạo thủ công.',
        'Nhờ kết hợp mô hình nền tảng thị giác với phản hồi xúc giác độ phân giải cao ở đầu ngón tay, robot nay có thể tự điều chỉnh lực nắm theo thời gian thực khi tiếp xúc với vật liệu dễ vỡ.'
      ]
    },
    {
      id: 'grid-security',
      placement: 'grid',
      category: 'An ninh mạng',
      title: 'Tự động hóa vá lỗ hổng Zero-Day bằng tác nhân AI kiểm thử mã nguồn',
      date: '12 Tháng 12, 2026',
      readTime: '5 phút đọc',
      author: 'Hải Đăng',
      image: 'assets/images/card-security.svg',
      imageAlt: 'Minh họa khiên bảo mật và kiến trúc mã hóa không tin cậy',
      excerpt:
        'Các hệ thống phòng thủ chủ động có thể phát hiện, tái hiện lỗi bộ nhớ và đề xuất bản vá trước khi tin tặc khai thác.',
      content: [
        'Tốc độ phát hiện lỗ hổng đang thay đổi cán cân giữa phòng thủ và tấn công mạng. Các tác nhân AI chuyên biệt hiện có khả năng đọc hiểu toàn bộ đồ thị phụ thuộc của kho mã lớn.',
        'Khi phát hiện đường dẫn thực thi bất thường, hệ thống tự tạo kịch bản kiểm thử đơn vị để xác minh lỗ hổng trước khi gửi đề xuất chỉnh sửa cho kỹ sư bảo mật phê duyệt.'
      ]
    },
    {
      id: 'grid-datacenter',
      placement: 'grid',
      category: 'Trí tuệ nhân tạo',
      title: 'Trung tâm dữ liệu xanh: Tái sử dụng nhiệt thải từ làm mát chất lỏng cho đô thị',
      date: '11 Tháng 12, 2026',
      readTime: '4 phút đọc',
      author: 'Minh Khôi',
      image: 'assets/images/card-datacenter.svg',
      imageAlt: 'Minh họa hệ thống máy chủ trung tâm dữ liệu làm mát chất lỏng',
      excerpt:
        'Hệ thống làm mát trực tiếp trên chip biến nguồn nhiệt khổng lồ của cụm GPU thành năng lượng sưởi ấm bền vững.',
      content: [
        'Khi mật độ công suất trên mỗi tủ rack vượt ngưỡng 100 kW, làm mát bằng không khí truyền thống không còn đáp ứng nổi nhu cầu tản nhiệt.',
        'Các trung tâm dữ liệu thế hệ mới áp dụng vòng tuần hoàn chất lỏng khép kín, vừa giữ nhiệt độ chip ổn định vừa thu hồi tới 80% nhiệt lượng phục vụ mạng lưới nước nóng đô thị lân cận.'
      ]
    },
    {
      id: 'grid-edge',
      placement: 'grid',
      category: 'Trí tuệ nhân tạo',
      title: 'AI chạy cục bộ trên laptop: Trải nghiệm trợ lý ngoại tuyến đạt tốc độ tức thì',
      date: '10 Tháng 12, 2026',
      readTime: '3 phút đọc',
      author: 'Lan Phương',
      image: 'assets/images/card-edge-ai.svg',
      imageAlt: 'Minh họa máy tính cá nhân xử lý trí tuệ nhân tạo ngoại tuyến',
      excerpt:
        'Bộ xử lý NPU tích hợp cùng định dạng mô hình nén cho phép tóm tắt tài liệu và dịch thuật mượt mà không cần Internet.',
      content: [
        'Sự phổ cập của nhân xử lý thần kinh (NPU) trên máy tính cá nhân giúp tác vụ AI chuyển từ đặc quyền đám mây thành tính năng mặc định ngay trên thiết bị.',
        'Người dùng có thể tìm kiếm ngữ nghĩa xuyên suốt hàng chục nghìn tệp PDF cá nhân với độ trễ dưới 200 mili-giây mà hoàn toàn giữ nguyên quyền riêng tư.'
      ]
    },
    {
      id: 'grid-science',
      placement: 'grid',
      category: 'Khoa học số',
      title: 'Thiết kế vật liệu pin thể rắn mới nhờ mô phỏng cấu trúc phân tử bằng AI',
      date: '09 Tháng 12, 2026',
      readTime: '6 phút đọc',
      author: 'Ngọc Anh',
      image: 'assets/images/card-science.svg',
      imageAlt: 'Minh họa cấu trúc chuỗi phân tử trong nghiên cứu khoa học số',
      excerpt:
        'Thời gian sàng lọc ứng viên chất điện phân rắn giảm từ nhiều năm xuống còn vài tuần nhờ thuật toán khuếch tán tinh thể.',
      content: [
        'Việc tìm kiếm vật liệu dẫn ion ổn định ở nhiệt độ phòng từng đòi hỏi hàng nghìn thí nghiệm thử-sai tốn kém trong phòng hóa học.',
        'Mô hình dự đoán cấu trúc tinh thể thế hệ mới đã giúp các nhà khoa học thu hẹp hàng triệu tổ hợp nguyên tố xuống còn 18 ứng viên tiềm năng cao, mở ra hướng đi thực tế cho pin mật độ năng lượng cao.'
      ]
    }
  ];

  function cloneDefaults() {
    return DEFAULT_ARTICLES.map(function (item) {
      return Object.assign({}, item, {
        content: Array.isArray(item.content) ? item.content.slice() : []
      });
    });
  }

  function getArticles() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = cloneDefaults();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return cloneDefaults();
      }
      return parsed;
    } catch (e) {
      return cloneDefaults();
    }
  }

  function saveArticles(articles) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
      return true;
    } catch (e) {
      return false;
    }
  }

  function normalizeHeroPlacement(articles, heroId) {
    return articles.map(function (item) {
      if (item.id !== heroId && item.placement === 'hero') {
        return Object.assign({}, item, { placement: 'grid' });
      }
      return item;
    });
  }

  function upsertArticle(articleData) {
    let articles = getArticles();
    const existingIndex = articles.findIndex(function (item) {
      return item.id === articleData.id;
    });

    const normalized = Object.assign({}, articleData, {
      id: articleData.id || 'art-' + Date.now(),
      image: articleData.image || 'assets/images/card-chip.svg',
      imageAlt: articleData.imageAlt || articleData.title,
      content: Array.isArray(articleData.content)
        ? articleData.content
        : String(articleData.content || '')
            .split(/\n\s*\n/)
            .map(function (p) {
              return p.trim();
            })
            .filter(Boolean)
    });

    if (normalized.placement === 'hero') {
      articles = normalizeHeroPlacement(articles, normalized.id);
    }

    if (existingIndex >= 0) {
      articles[existingIndex] = normalized;
    } else {
      articles.unshift(normalized);
    }

    const ok = saveArticles(articles);
    return { ok: ok, articles: articles, article: normalized };
  }

  function deleteArticle(id) {
    const articles = getArticles().filter(function (item) {
      return item.id !== id;
    });
    const ok = saveArticles(articles);
    return { ok: ok, articles: articles };
  }

  function resetArticles() {
    const seeded = cloneDefaults();
    saveArticles(seeded);
    return seeded;
  }

  function getHomepageSections() {
    const categories = getCategories();
    const hiddenCategoryNames = new Set(
      categories
        .filter(function (cat) {
          return Boolean(cat.hidden);
        })
        .map(function (cat) {
          return cat.name;
        })
    );

    const articles = getArticles().filter(function (article) {
      return !hiddenCategoryNames.has(article.category);
    });

    let hero = articles.find(function (a) {
      return a.placement === 'hero';
    });
    if (!hero && articles.length > 0) {
      hero = articles[0];
    }

    const mostRead = articles
      .filter(function (a) {
        return a.placement === 'mostRead' && (!hero || a.id !== hero.id);
      })
      .slice(0, 3)
      .map(function (item, idx) {
        return Object.assign({}, item, { rank: '0' + (idx + 1) });
      });

    const mostReadIds = new Set(mostRead.map(function (a) {
      return a.id;
    }));

    const grid = articles.filter(function (a) {
      if (hero && a.id === hero.id) return false;
      if (mostReadIds.has(a.id)) return false;
      return a.placement === 'grid' || a.placement === 'mostRead';
    });

    return {
      all: articles,
      hero: hero || null,
      mostRead: mostRead,
      grid: grid
    };
  }

  function cloneDefaultCategories() {
    return DEFAULT_CATEGORIES.map(function (cat) {
      return Object.assign({}, cat);
    });
  }

  function getCategories() {
    try {
      const raw = localStorage.getItem(CATEGORY_STORAGE_KEY);
      if (!raw) {
        const seeded = cloneDefaultCategories();
        localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return cloneDefaultCategories();
      }
      return parsed.map(function (cat) {
        return Object.assign({}, cat, { hidden: Boolean(cat.hidden) });
      });
    } catch (e) {
      return cloneDefaultCategories();
    }
  }

  function getVisibleCategories() {
    return getCategories().filter(function (cat) {
      return !cat.hidden;
    });
  }

  function saveCategories(categories) {
    try {
      localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
      return true;
    } catch (e) {
      return false;
    }
  }

  function upsertCategory(categoryData) {
    const categories = getCategories();
    const trimmedName = String(categoryData.name || '').trim();
    const trimmedDesc = String(categoryData.description || '').trim();

    if (!trimmedName) {
      return { ok: false, error: 'Tên chuyên mục không được để trống.' };
    }

    const duplicate = categories.find(function (cat) {
      return cat.name.toLowerCase() === trimmedName.toLowerCase() && cat.id !== categoryData.id;
    });
    if (duplicate) {
      return { ok: false, error: 'Chuyên mục này đã tồn tại.' };
    }

    const existingIndex = categories.findIndex(function (cat) {
      return cat.id === categoryData.id;
    });

    if (existingIndex >= 0) {
      const oldName = categories[existingIndex].name;
      const updated = Object.assign({}, categories[existingIndex], {
        name: trimmedName,
        description: trimmedDesc,
        hidden:
          typeof categoryData.hidden === 'boolean'
            ? categoryData.hidden
            : Boolean(categories[existingIndex].hidden)
      });
      categories[existingIndex] = updated;
      const ok = saveCategories(categories);

      if (ok && oldName !== trimmedName) {
        const updatedArticles = getArticles().map(function (article) {
          if (article.category === oldName) {
            return Object.assign({}, article, { category: trimmedName });
          }
          return article;
        });
        saveArticles(updatedArticles);
      }

      return { ok: ok, categories: categories, category: updated, renamedFrom: oldName !== trimmedName ? oldName : null };
    }

    const created = {
      id: 'cat-' + Date.now(),
      name: trimmedName,
      description: trimmedDesc,
      hidden: Boolean(categoryData.hidden)
    };
    categories.push(created);
    const ok = saveCategories(categories);
    return { ok: ok, categories: categories, category: created };
  }

  function deleteCategory(id) {
    const categories = getCategories();
    if (categories.length <= 1) {
      return { ok: false, error: 'Cần giữ lại ít nhất một chuyên mục.' };
    }

    const target = categories.find(function (cat) {
      return cat.id === id;
    });
    if (!target) {
      return { ok: false, error: 'Không tìm thấy chuyên mục.' };
    }

    const remaining = categories.filter(function (cat) {
      return cat.id !== id;
    });
    const ok = saveCategories(remaining);

    if (ok) {
      const fallbackName = remaining[0].name;
      const updatedArticles = getArticles().map(function (article) {
        if (article.category === target.name) {
          return Object.assign({}, article, { category: fallbackName });
        }
        return article;
      });
      saveArticles(updatedArticles);
    }

    return { ok: ok, categories: remaining, deletedName: target.name };
  }

  function setCategoryHidden(id, hidden) {
    const categories = getCategories();
    const index = categories.findIndex(function (cat) {
      return cat.id === id;
    });
    if (index < 0) {
      return { ok: false, error: 'Không tìm thấy chuyên mục.' };
    }
    const updated = Object.assign({}, categories[index], { hidden: Boolean(hidden) });
    categories[index] = updated;
    const ok = saveCategories(categories);
    return { ok: ok, categories: categories, category: updated };
  }

  function resetCategories() {
    const seeded = cloneDefaultCategories();
    saveCategories(seeded);
    return seeded;
  }

  global.VectoStore = {
    STORAGE_KEY: STORAGE_KEY,
    CATEGORY_STORAGE_KEY: CATEGORY_STORAGE_KEY,
    IMAGE_PRESETS: IMAGE_PRESETS,
    getArticles: getArticles,
    saveArticles: saveArticles,
    upsertArticle: upsertArticle,
    deleteArticle: deleteArticle,
    resetArticles: resetArticles,
    getHomepageSections: getHomepageSections,
    getCategories: getCategories,
    getVisibleCategories: getVisibleCategories,
    saveCategories: saveCategories,
    upsertCategory: upsertCategory,
    setCategoryHidden: setCategoryHidden,
    deleteCategory: deleteCategory,
    resetCategories: resetCategories
  };
})(window);
