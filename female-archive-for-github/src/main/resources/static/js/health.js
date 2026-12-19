document.addEventListener('DOMContentLoaded', function () {

    const knowledgeList = document.getElementById('knowledgeList');
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    const closeModal = document.querySelector('.close-modal');

    let allKnowledge = [];
    let currentCategory = 'all';
    let currentUser = null;

    // 分类图标映射
    const categoryIcons = {
        "生理健康": "🌸",
        "心理健康": "💭",
        "生活指南": "📖",
        "文化视角": "📚"
    };

    // ========== 用户相关函数 ==========
    async function fetchCurrentUser() {
        try {
            const res = await fetch('/api/auth/me');
            const data = await res.json();
            if (data.loggedIn) {
                currentUser = data;
                window.currentUser = data;
            } else {
                currentUser = null;
                window.currentUser = null;
            }
        } catch (err) {
            currentUser = null;
            window.currentUser = null;
        }
    }

    async function checkFavorited(targetType, targetId) {
        if (!currentUser) return false;
        try {
            const res = await fetch(`/api/favorite/check?targetType=${targetType}&targetId=${targetId}`);
            const data = await res.json();
            return data.favorited || false;
        } catch {
            return false;
        }
    }

    async function addFavorite(targetType, targetId, btnElement) {
        if (!currentUser) {
            alert('请先登录');
            return false;
        }
        try {
            const res = await fetch('/api/favorite/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetType, targetId })
            });
            const data = await res.json();
            if (data.success) {
                if (btnElement) {
                    btnElement.innerHTML = '★';
                    btnElement.style.color = '#f5a623';
                    btnElement.classList.add('favorited');
                }
                return true;
            } else {
                alert(data.message);
                return false;
            }
        } catch (err) {
            alert('收藏失败，请重试');
            return false;
        }
    }

    async function removeFavorite(targetType, targetId, btnElement) {
        if (!currentUser) {
            alert('请先登录');
            return false;
        }
        try {
            const res = await fetch('/api/favorite/remove', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetType, targetId })
            });
            const data = await res.json();
            if (data.success) {
                if (btnElement) {
                    btnElement.innerHTML = '☆';
                    btnElement.style.color = '';
                    btnElement.classList.remove('favorited');
                }
                return true;
            } else {
                alert(data.message);
                return false;
            }
        } catch (err) {
            alert('取消收藏失败，请重试');
            return false;
        }
    }

    // 加载数据（从API）
    function loadData() {
        return fetch('/api/health/list')
            .then(response => response.json())
            .then(data => {
                allKnowledge = data;
                return allKnowledge;
            })
            .catch(error => {
                console.error('加载数据失败:', error);
                knowledgeList.innerHTML = '<div class="loading">加载失败，请刷新页面重试</div>';
                return [];
            });
    }

    // 筛选知识
    function filterKnowledge() {
        if (currentCategory === 'all') {
            return allKnowledge;
        }
        return allKnowledge.filter(item => item.category === currentCategory);
    }

    // 渲染知识列表
    function renderKnowledge() {
        const filtered = filterKnowledge();

        if (filtered.length === 0) {
            knowledgeList.innerHTML = '<div class="loading">暂无相关知识</div>';
            return;
        }

        knowledgeList.innerHTML = filtered.map(item => {
            const icon = categoryIcons[item.category] || "📌";
            return `
                <div class="knowledge-card" data-id="${item.id}">
                    <div class="card-category">${icon} ${item.category}</div>
                    <div class="card-title">${item.title}</div>
                    <div class="card-summary">${item.summary}</div>
                </div>
            `;
        }).join('');

        // 绑定卡片点击事件
        document.querySelectorAll('.knowledge-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = parseInt(card.getAttribute('data-id'));
                const item = allKnowledge.find(k => k.id === id);
                if (item) {
                    openModal(item);
                }
            });
        });
    }

    // 打开弹窗
    async function openModal(item) {
        const icon = categoryIcons[item.category] || "📌";

        let tipsHtml = '';
        if (item.tips) {
            tipsHtml = `
                <div class="modal-tips">
                    <strong>💡 小贴士</strong><br>
                    ${item.tips}
                </div>
            `;
        }

        // 检查收藏状态
        const isFavorited = await checkFavorited('health', item.id);
        const starColor = isFavorited ? '#f5a623' : '#aaa';
        const starChar = isFavorited ? '★' : '☆';

        modalBody.innerHTML = `
            <div class="modal-category">${icon} ${item.category}</div>
            <h2 class="modal-title">${item.title}</h2>
            <div class="modal-content-text">${item.content}</div>
            ${tipsHtml}
            <div class="modal-actions" style="margin-top: 24px; display: flex; justify-content: flex-end;">
                <button class="favorite-btn" data-id="${item.id}" data-type="health" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: ${starColor};">
                    ${starChar}
                </button>
            </div>
        `;
        modal.style.display = 'flex';

        // 绑定收藏按钮事件
        const favBtn = document.querySelector('.favorite-btn');
        if (favBtn) {
            let currentFavorited = isFavorited;
            favBtn.onclick = async (e) => {
                e.stopPropagation();
                if (!currentUser) {
                    alert('请先登录');
                    return;
                }
                if (currentFavorited) {
                    const success = await removeFavorite('health', item.id, favBtn);
                    if (success) currentFavorited = false;
                } else {
                    const success = await addFavorite('health', item.id, favBtn);
                    if (success) currentFavorited = true;
                }
            };
        }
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
                currentCategory = this.getAttribute('data-category');
                renderKnowledge();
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
    async function init() {
        await fetchCurrentUser();
        await loadData();
        renderKnowledge();
        initFilterButtons();
        initModal();
        initLangButtons();

        async function checkAndOpenHealthFromUrl() {
            const urlParams = new URLSearchParams(window.location.search);
            const healthId = urlParams.get('id');
            if (healthId) {
                if (allKnowledge.length === 0) {
                    await loadData();
                }
                const item = allKnowledge.find(k => k.id == healthId);
                if (item) {
                    setTimeout(() => openModal(item), 300);
                }
            }
        }
        checkAndOpenHealthFromUrl();
    }

    init();
});