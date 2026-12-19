document.addEventListener('DOMContentLoaded', function () {

    const searchInput = document.getElementById('searchInput');
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalCards = document.getElementById('modalCards');
    const closeModal = document.querySelector('.close-modal');

    let allWomen = [];

    // 文本映射（增加领域名称）
    const texts = {
        searchPlaceholder: {
            cn: "🔍 搜索女性人物（姓名、领域）...",
            en: "🔍 Search women (name, field)..."
        },
        backHome: {
            cn: "← 返回首页",
            en: "← Back to Home"
        },
        // 领域名称双语
        fields: {
            cn: {
                science: "科学",
                literature: "文学",
                politics: "政治/社会",
                art: "艺术",
                philosophy: "思想/哲学",
                sports: "体育",
                business: "商业/经济",
                others: "其他"
            },
            en: {
                science: "Science",
                literature: "Literature",
                politics: "Politics/Society",
                art: "Art",
                philosophy: "Philosophy",
                sports: "Sports",
                business: "Business",
                others: "Others"
            }
        }
    };

    // 领域列表（使用 key 而不是直接写中文）
    const fieldsData = [
        { icon: "🧪", key: "science", dataField: "科学" },
        { icon: "📖", key: "literature", dataField: "文学" },
        { icon: "⚖️", key: "politics", dataField: "政治/社会" },
        { icon: "🎨", key: "art", dataField: "艺术" },
        { icon: "💭", key: "philosophy", dataField: "思想/哲学" },
        { icon: "🏅", key: "sports", dataField: "体育" },
        { icon: "📊", key: "business", dataField: "商业/经济" },
        { icon: "🌟", key: "others", dataField: "其他" }
    ];

    // 应用翻译
    function applyTranslation() {
        const lang = window.lang.get();

        // 翻译带 data-lang 的元素
        document.querySelectorAll('[data-lang]').forEach(el => {
            const key = el.getAttribute('data-lang');
            if (texts[key] && texts[key][lang]) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = texts[key][lang];
                } else {
                    el.innerHTML = texts[key][lang];
                }
            }
        });

        // 翻译领域卡片名称
        const fieldNames = texts.fields[lang];
        document.querySelectorAll('.field-card').forEach(card => {
            const fieldKey = card.getAttribute('data-field-key');
            if (fieldKey && fieldNames[fieldKey]) {
                const nameEl = card.querySelector('.field-name');
                if (nameEl) {
                    nameEl.textContent = fieldNames[fieldKey];
                }
            }
        });
    }

    // 生成人物卡片路径
    function getPersonPagePath(woman) {
        return `person.html?id=${woman.id}`;
    }

    // 加载数据
    function loadData() {
        return fetch('/api/persons')
            .then(response => response.json())
            .then(data => {
                allWomen = data;
                return allWomen;
            })
            .catch(error => {
                console.error('加载数据失败:', error);
                return [];
            });
    }

    // 关闭弹窗
    function closeModalFunc() {
        modal.style.display = 'none';
    }

    // 打开弹窗
    function openModal(title, womenList) {
        const lang = window.lang.get();

        if (womenList.length === 0) {
            modalCards.innerHTML = '<p style="text-align:center;color:#888;">暂无相关人物</p>';
        } else {
            modalCards.innerHTML = womenList.map(woman => {
                const name = lang === 'cn' ? woman.name : (woman.nameEn || woman.name);
                const summary = lang === 'cn' ? woman.summary : (woman.summaryEn || woman.summary);

                // 处理名言（从 JSON 字符串解析）
                let quotesArray = [];
                let quotesEnArray = [];
                try {
                    quotesArray = woman.quotes ? JSON.parse(woman.quotes) : [];
                } catch(e) {
                    quotesArray = woman.quotes ? [woman.quotes] : [];
                }
                try {
                    quotesEnArray = woman.quotesEn ? JSON.parse(woman.quotesEn) : [];
                } catch(e) {
                    quotesEnArray = woman.quotesEn ? [woman.quotesEn] : [];
                }

                let quoteText = '';
                if (lang === 'cn') {
                    if (quotesArray.length > 0) {
                        let fullQuote = quotesArray[0];
                        let shortQuote = fullQuote.length > 40 ? fullQuote.substring(0, 40) + '...' : fullQuote;
                        quoteText = `<div class="modal-person-quote">“${shortQuote}”</div>`;
                    }
                } else {
                    if (quotesEnArray.length > 0) {
                        let fullQuote = quotesEnArray[0];
                        let shortQuote = fullQuote.length > 40 ? fullQuote.substring(0, 40) + '...' : fullQuote;
                        quoteText = `<div class="modal-person-quote">“${shortQuote}”</div>`;
                    }
                }

                return `
                <div class="modal-person-card" onclick="location.href='person.html?id=${woman.id}'">
                    <div class="modal-person-name">${name}</div>
                    <div class="modal-person-summary">${summary}</div>
                    ${quoteText}
                </div>
            `;
            }).join('');
        }
        modalTitle.textContent = title;
        modal.style.display = 'flex';
    }

    // 渲染领域卡片
    function renderFieldsGrid() {
        const fieldsGrid = document.getElementById('fieldsGrid');
        if (!fieldsGrid) return;

        fieldsGrid.innerHTML = fieldsData.map(field => `
            <div class="field-card" data-field="${field.dataField}" data-field-key="${field.key}">
                <div class="field-icon">${field.icon}</div>
                <div class="field-name">${field.key}</div>
            </div>
        `).join('');

        document.querySelectorAll('.field-card').forEach(card => {
            card.addEventListener('click', function () {
                const field = this.getAttribute('data-field');
                const filteredWomen = allWomen.filter(woman => woman.field === field);
                const lang = window.lang.get();
                const fieldNames = texts.fields[lang];
                const fieldKey = this.getAttribute('data-field-key');
                const fieldDisplayName = fieldNames[fieldKey] || field;
                openModal(`${fieldDisplayName}·她们`, filteredWomen);
            });
        });

        // 应用翻译
        applyTranslation();
    }

    // 搜索功能
    function initSearch() {
        if (!searchInput) return;

        searchInput.addEventListener('input', function () {
            const keyword = this.value.trim().toLowerCase();
            if (keyword === '') return;

            const lang = window.lang.get();
            const filteredWomen = allWomen.filter(woman => {
                const name = (lang === 'cn' ? woman.name : (woman.nameEn || woman.name)).toLowerCase();
                const field = (lang === 'cn' ? woman.field : (woman.fieldEn || woman.field)).toLowerCase();
                const summary = (lang === 'cn' ? woman.summary : (woman.summaryEn || woman.summary)).toLowerCase();
                return name.includes(keyword) || field.includes(keyword) || summary.includes(keyword);
            });

            if (filteredWomen.length > 0 || keyword !== '') {
                openModal(`搜索结果：“${this.value}”`, filteredWomen);
            }
        });
    }

    // 初始化弹窗关闭
    function initModal() {
        if (closeModal) closeModal.addEventListener('click', closeModalFunc);
        window.addEventListener('click', function (event) {
            if (event.target === modal) closeModalFunc();
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && modal.style.display === 'flex') closeModalFunc();
        });
    }

    // 初始化语言按钮
    function initLangButtons() {
        const cnBtn = document.getElementById('langCn');
        const enBtn = document.getElementById('langEn');
        const lang = window.lang.get();

        if (cnBtn && enBtn) {
            if (lang === 'cn') {
                cnBtn.classList.add('active');
                enBtn.classList.remove('active');
            } else {
                enBtn.classList.add('active');
                cnBtn.classList.remove('active');
            }

            cnBtn.addEventListener('click', () => window.lang.set('cn'));
            enBtn.addEventListener('click', () => window.lang.set('en'));
        }
    }

    // 页面初始化
    loadData().then(() => {
        renderFieldsGrid();
        initSearch();
        initModal();
        initLangButtons();
    });
});