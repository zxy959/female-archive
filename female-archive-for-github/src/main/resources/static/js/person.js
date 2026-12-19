document.addEventListener('DOMContentLoaded', function () {

    let currentWoman = null;
    let currentUser = null;

    // 标题映射（含底部按钮）
    const titles = {
        cn: {
            back: "← 返回档案库",
            bio: "📖 生平事迹",
            works: "📚 主要作品",
            achievements: "✨ 代表成果",
            quotes: "💬 她说",
            moments: "⭐ 重要瞬间",
            today: "🔗 她与今天",
            remaining: "📌 剩余空间",
            knowledge: "📝 补充知识",
            browseAll: "📖 浏览全部档案库",
            backHomeFooter: "🏠 返回首页"
        },
        en: {
            back: "← Back to Archive",
            bio: "📖 Life Story",
            works: "📚 Major Works",
            achievements: "✨ Key Achievements",
            quotes: "💬 Her Words",
            moments: "⭐ Important Moments",
            today: "🔗 Her & Today",
            remaining: "📌 Unfinished",
            knowledge: "📝 Add Knowledge",
            browseAll: "📖 Browse All Archives",
            backHomeFooter: "🏠 Back to Home"
        }
    };

    // 领域图标
    const fieldIcons = {
        "科学": "🧪", "Science": "🧪",
        "文学": "📖", "Literature": "📖",
        "政治/社会": "⚖️", "Politics/Society": "⚖️",
        "艺术": "🎨", "Art": "🎨",
        "思想/哲学": "💭", "Philosophy": "💭",
        "体育": "🏅", "Sports": "🏅",
        "商业/经济": "📊", "Business": "📊",
        "其他": "🌟", "Others": "🌟"
    };

    function getUrlParam(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 从 API 获取当前用户
    async function fetchCurrentUser() {
        try {
            const res = await fetch('/api/auth/me');
            const data = await res.json();
            if (data.loggedIn) {
                currentUser = data;
            } else {
                currentUser = null;
            }
        } catch (err) {
            currentUser = null;
        }
    }

    // 从 API 获取人物数据
    async function loadPersonFromApi(personId) {
        try {
            const res = await fetch(`/api/person/${personId}`);
            if (!res.ok) throw new Error('人物不存在');
            return await res.json();
        } catch (err) {
            console.error('加载人物失败:', err);
            return null;
        }
    }

    // 检查是否已收藏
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

    // 添加收藏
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

    // 取消收藏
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

    // ========== 补充知识功能 ==========
    async function loadKnowledgeList(personId) {
        const knowledgeListEl = document.getElementById('knowledgeList');
        if (!knowledgeListEl) return;

        try {
            const response = await fetch(`/api/knowledge/list?personId=${personId}`);
            const items = await response.json();

            if (items.length === 0) {
                knowledgeListEl.innerHTML = '<div class="empty-message">✨ 暂无补充内容，欢迎分享你知道的故事</div>';
                return;
            }

            // 获取当前用户信息
            let currentUserId = null;
            let currentUserRole = null;
            try {
                const meRes = await fetch('/api/auth/me');
                const meData = await meRes.json();
                if (meData.loggedIn) {
                    currentUserId = meData.userId;
                    currentUserRole = meData.role;
                }
            } catch(e) {}

            // 获取点赞状态
            let likeStatusMap = new Map();
            if (currentUserId) {
                for (const item of items) {
                    try {
                        const likeRes = await fetch(`/api/knowledge/like/check/${item.id}`);
                        const likeData = await likeRes.json();
                        likeStatusMap.set(item.id, likeData.liked || false);
                    } catch(e) {}
                }
            }

            let html = '';
            for (const item of items) {
                const canDelete = currentUserId && (item.userId === currentUserId || currentUserRole === 'admin');
                const isLiked = likeStatusMap.get(item.id) || false;
                const likeBtnClass = isLiked ? 'knowledge-like-btn liked' : 'knowledge-like-btn';

                html += `
                <div class="knowledge-item" data-id="${item.id}">
                    <div class="knowledge-header">
                        <span class="knowledge-author">👤 ${escapeHtml(item.nickname || '网友补充')}</span>
                        <span class="knowledge-date">${item.createTime ? new Date(item.createTime).toLocaleDateString() : ''}</span>
                        ${canDelete ? `<button class="delete-knowledge-btn" data-id="${item.id}">删除</button>` : ''}
                    </div>
                    <div class="knowledge-content">${escapeHtml(item.content)}</div>
                    <div class="knowledge-footer">
                        <button class="${likeBtnClass}" data-id="${item.id}">
                            👍 <span class="like-count">${item.likeCount || 0}</span>
                        </button>
                    </div>
                </div>
            `;
            }
            knowledgeListEl.innerHTML = html;

            // 绑定删除按钮
            document.querySelectorAll('.delete-knowledge-btn').forEach(btn => {
                btn.onclick = async (e) => {
                    e.stopPropagation();
                    const id = btn.dataset.id;
                    if (confirm('确定要删除这条补充吗？')) {
                        const res = await fetch(`/api/knowledge/${id}`, { method: 'DELETE' });
                        const result = await res.json();
                        if (result.success) {
                            loadKnowledgeList(personId);
                        } else {
                            alert(result.message);
                        }
                    }
                };
            });

            // 绑定点赞按钮
            document.querySelectorAll('.knowledge-like-btn').forEach(btn => {
                btn.onclick = async (e) => {
                    e.stopPropagation();
                    if (!currentUserId) {
                        alert('请先登录');
                        return;
                    }
                    const id = btn.dataset.id;
                    const res = await fetch(`/api/knowledge/like/${id}`, { method: 'POST' });
                    const data = await res.json();
                    if (data.success) {
                        const countSpan = btn.querySelector('.like-count');
                        countSpan.textContent = data.likeCount;
                        if (data.isLiked) {
                            btn.classList.add('liked');
                        } else {
                            btn.classList.remove('liked');
                        }
                    } else {
                        alert(data.message);
                    }
                };
            });

        } catch (error) {
            console.error('加载补充知识失败:', error);
            knowledgeListEl.innerHTML = '<div class="empty-message">加载失败，请刷新页面</div>';
        }
    }

    function renderPerson(woman) {
        if (!woman) return;
        currentWoman = woman;

        const lang = window.lang.get();

        // 设置返回按钮文字
        const backLink = document.getElementById('backLink');
        if (backLink) backLink.innerHTML = titles[lang].back;

        // 设置所有标题
        const bioTitle = document.getElementById('bioTitle');
        const worksTitle = document.getElementById('worksTitle');
        const achievementsTitle = document.getElementById('achievementsTitle');
        const quotesTitle = document.getElementById('quotesTitle');
        const momentsTitle = document.getElementById('momentsTitle');
        const todayTitle = document.getElementById('todayTitle');
        const remainingTitle = document.getElementById('remainingTitle');
        const knowledgeTitle = document.getElementById('knowledgeTitle');

        if (bioTitle) bioTitle.innerHTML = titles[lang].bio;
        if (worksTitle) worksTitle.innerHTML = titles[lang].works;
        if (achievementsTitle) achievementsTitle.innerHTML = titles[lang].achievements;
        if (quotesTitle) quotesTitle.innerHTML = titles[lang].quotes;
        if (momentsTitle) momentsTitle.innerHTML = titles[lang].moments;
        if (todayTitle) todayTitle.innerHTML = titles[lang].today;
        if (remainingTitle) remainingTitle.innerHTML = titles[lang].remaining;
        if (knowledgeTitle) knowledgeTitle.innerHTML = titles[lang].knowledge;

        // 设置底部按钮文字
        const browseAllEl = document.querySelector('[data-lang="browseAll"]');
        const backHomeFooterEl = document.querySelector('[data-lang="backHomeFooter"]');
        if (browseAllEl) browseAllEl.innerHTML = titles[lang].browseAll;
        if (backHomeFooterEl) backHomeFooterEl.innerHTML = titles[lang].backHomeFooter;

        // 基本字段
        const name = lang === 'cn' ? woman.name : (woman.nameEn || woman.name);
        const summary = lang === 'cn' ? woman.summary : (woman.summaryEn || woman.summary);
        const bio = lang === 'cn' ? woman.bio : (woman.bioEn || woman.bio);
        const country = lang === 'cn' ? woman.country : (woman.countryEn || woman.country);
        const field = lang === 'cn' ? woman.field : (woman.fieldEn || woman.field);
        const icon = fieldIcons[field] || "📌";

        // ========== 处理需要从 JSON 字符串解析的字段 ==========

        let worksArray = [];
        try {
            worksArray = woman.works ? JSON.parse(woman.works) : [];
        } catch(e) {
            worksArray = woman.works ? [woman.works] : [];
        }
        let worksEnArray = [];
        try {
            worksEnArray = woman.worksEn ? JSON.parse(woman.worksEn) : [];
        } catch(e) {
            worksEnArray = woman.worksEn ? [woman.worksEn] : [];
        }
        const works = lang === 'cn' ? worksArray : worksEnArray;

        let achievementsArray = [];
        try {
            achievementsArray = woman.representativeWorks ? JSON.parse(woman.representativeWorks) : [];
        } catch(e) {
            achievementsArray = woman.representativeWorks ? [woman.representativeWorks] : [];
        }
        let achievementsEnArray = [];
        try {
            achievementsEnArray = woman.representativeWorksEn ? JSON.parse(woman.representativeWorksEn) : [];
        } catch(e) {
            achievementsEnArray = woman.representativeWorksEn ? [woman.representativeWorksEn] : [];
        }
        const achievements = lang === 'cn' ? achievementsArray : achievementsEnArray;

        let quotesArray = [];
        try {
            quotesArray = woman.quotes ? JSON.parse(woman.quotes) : [];
        } catch(e) {
            quotesArray = woman.quotes ? [woman.quotes] : [];
        }
        let quotesEnArray = [];
        try {
            quotesEnArray = woman.quotesEn ? JSON.parse(woman.quotesEn) : [];
        } catch(e) {
            quotesEnArray = woman.quotesEn ? [woman.quotesEn] : [];
        }
        const quotes = lang === 'cn' ? quotesArray : quotesEnArray;

        let momentsArray = [];
        try {
            momentsArray = woman.moments ? JSON.parse(woman.moments) : [];
        } catch(e) {
            momentsArray = woman.moments ? [woman.moments] : [];
        }
        let momentsEnArray = [];
        try {
            momentsEnArray = woman.momentsEn ? JSON.parse(woman.momentsEn) : [];
        } catch(e) {
            momentsEnArray = woman.momentsEn ? [woman.momentsEn] : [];
        }
        const moments = lang === 'cn' ? momentsArray : momentsEnArray;

        const today = lang === 'cn' ? (woman.today || '') : (woman.todayEn || woman.today || '');
        const remaining = lang === 'cn' ? (woman.remaining || '') : (woman.remainingEn || woman.remaining || '');

        // 更新页面
        document.title = `${name} · 她们·女性档案室`;

        const personNameEl = document.getElementById('personName');
        const personEraEl = document.getElementById('personEra');
        const personFieldEl = document.getElementById('personField');
        const personSummaryEl = document.getElementById('personSummary');
        const bioTextEl = document.getElementById('bioText');

        if (personNameEl) personNameEl.textContent = name;
        if (personEraEl) personEraEl.textContent = `${woman.era} · ${country}`;
        if (personFieldEl) personFieldEl.innerHTML = `${icon} ${field}`;
        if (personSummaryEl) personSummaryEl.textContent = summary;
        if (bioTextEl) bioTextEl.textContent = bio;

        const worksListEl = document.getElementById('worksList');
        if (worksListEl) {
            worksListEl.innerHTML = works && works.length ? works.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        }

        const achievementsListEl = document.getElementById('achievementsList');
        if (achievementsListEl) {
            achievementsListEl.innerHTML = achievements && achievements.length ? achievements.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        }

        const quotesListEl = document.getElementById('quotesList');
        if (quotesListEl) {
            quotesListEl.innerHTML = quotes && quotes.length ? quotes.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        }

        const momentsListEl = document.getElementById('momentsList');
        if (momentsListEl) {
            momentsListEl.innerHTML = moments && moments.length ? moments.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        }

        const todayTextEl = document.getElementById('todayText');
        if (todayTextEl) todayTextEl.textContent = today || '暂无 / Not available';

        const remainingTextEl = document.getElementById('remainingText');
        if (remainingTextEl) remainingTextEl.textContent = remaining || '暂无 / Not available';

        // 加载补充知识列表
        if (woman.id) {
            loadKnowledgeList(woman.id);
        }

        // 初始化补充知识提交按钮
        initSubmitButton(woman.id);
    }

    // 初始化补充知识提交按钮
    function initSubmitButton(personId) {
        const submitBtn = document.getElementById('submitBtn');
        const knowledgeInput = document.getElementById('knowledgeInput');

        if (!submitBtn) return;

        const newBtn = submitBtn.cloneNode(true);
        submitBtn.parentNode.replaceChild(newBtn, submitBtn);
        const finalBtn = document.getElementById('submitBtn');

        finalBtn.addEventListener('click', async function () {
            const content = knowledgeInput.value.trim();
            if (content === '') {
                alert('请写下你知道的故事');
                return;
            }

            try {
                const response = await fetch('/api/knowledge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        personId: parseInt(personId),
                        nickname: '网友补充',
                        content: content
                    })
                });

                const result = await response.json();
                if (result.success) {
                    alert('感谢你的补充！审核通过后会显示在页面中。');
                    knowledgeInput.value = '';
                    loadKnowledgeList(personId);
                } else {
                    alert('提交失败，请重试');
                }
            } catch (error) {
                console.error('提交补充知识失败:', error);
                alert('提交失败，请检查网络');
            }
        });
    }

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

    // 初始化收藏按钮
    async function initFavoriteButton(personId) {
        const favBtn = document.getElementById('favoriteBtn');
        if (!favBtn) return;

        const isFavorited = await checkFavorited('person', personId);
        if (isFavorited) {
            favBtn.innerHTML = '★';
            favBtn.style.color = '#f5a623';
            favBtn.classList.add('favorited');
        } else {
            favBtn.innerHTML = '☆';
            favBtn.style.color = '';
            favBtn.classList.remove('favorited');
        }

        favBtn.onclick = async () => {
            if (!currentUser) {
                alert('请先登录');
                return;
            }
            const isCurrentlyFavorited = favBtn.classList.contains('favorited');
            if (isCurrentlyFavorited) {
                const success = await removeFavorite('person', personId, favBtn);
                if (success) {
                    favBtn.innerHTML = '☆';
                    favBtn.style.color = '';
                    favBtn.classList.remove('favorited');
                }
            } else {
                const success = await addFavorite('person', personId, favBtn);
                if (success) {
                    favBtn.innerHTML = '★';
                    favBtn.style.color = '#f5a623';
                    favBtn.classList.add('favorited');
                }
            }
        };
    }

    // 页面初始化
    async function init() {
        await fetchCurrentUser();

        const personId = getUrlParam('id');
        if (!personId) {
            document.getElementById('personName').textContent = '未找到人物';
            document.getElementById('bioText').textContent = '请通过正确的链接访问人物档案。';
            return;
        }

        const woman = await loadPersonFromApi(personId);
        if (!woman) {
            document.getElementById('personName').textContent = '人物不存在';
            document.getElementById('bioText').textContent = `没有找到 ID 为 ${personId} 的人物。`;
            return;
        }

        renderPerson(woman);
        initLangButtons();
        await initFavoriteButton(woman.id);
    }

    init();
});