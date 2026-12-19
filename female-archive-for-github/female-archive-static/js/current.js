document.addEventListener('DOMContentLoaded', function () {

    const eventsList = document.getElementById('eventsList');
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    const closeModal = document.querySelector('.close-modal');

    let allEvents = [];
    let currentType = 'all';

    // 类型图标映射
    const typeIcons = {
        "时事": "📰",
        "政策": "📜",
        "神贴": "💬"
    };

    // 加载数据
    function loadData() {
        return fetch('data/current.json')
            .then(response => response.json())
            .then(data => {
                allEvents = data.sort((a, b) => new Date(b.date) - new Date(a.date));
                return allEvents;
            })
            .catch(error => {
                console.error('加载数据失败:', error);
                eventsList.innerHTML = '<div class="loading">加载失败，请刷新页面重试</div>';
                return [];
            });
    }

    // 筛选事件
    function filterEvents() {
        if (currentType === 'all') {
            return allEvents;
        }
        return allEvents.filter(event => event.type === currentType);
    }

    // 渲染事件列表
    function renderEvents() {
        const filtered = filterEvents();

        if (filtered.length === 0) {
            eventsList.innerHTML = '<div class="loading">暂无相关事件</div>';
            return;
        }

        eventsList.innerHTML = filtered.map(event => {
            const icon = typeIcons[event.type] || "📌";
            return `
                <div class="event-card" data-id="${event.id}">
                    <div class="event-date">${icon} ${event.date}</div>
                    <div class="event-title">${event.title}</div>
                    <div class="event-summary">${event.summary}</div>
                </div>
            `;
        }).join('');

        // 绑定卡片点击事件
        document.querySelectorAll('.event-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = parseInt(card.getAttribute('data-id'));
                const event = allEvents.find(e => e.id === id);
                if (event) {
                    openModal(event);
                }
            });
        });
    }

    // 打开弹窗
    function openModal(event) {
        const icon = typeIcons[event.type] || "📌";
        modalBody.innerHTML = `
            <div class="modal-type-icon">${icon} ${event.type}</div>
            <div class="modal-date">📅 ${event.date}</div>
            <h2 class="modal-title">${event.title}</h2>
            <div class="modal-source">📌 来源：${event.source}</div>
            <div class="modal-content-text">${event.content}</div>
        `;
        modal.style.display = 'flex';
    }

    // 关闭弹窗
    function closeModalFunc() {
        modal.style.display = 'none';
    }

    // 初始化分类按钮
    function initFilterButtons() {
        const buttons = document.querySelectorAll('.filter-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', function () {
                buttons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentType = this.getAttribute('data-type');
                renderEvents();
            });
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
        renderEvents();
        initFilterButtons();
        initModal();
        initLangButtons();
    });
});