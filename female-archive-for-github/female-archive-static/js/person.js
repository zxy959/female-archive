document.addEventListener('DOMContentLoaded', function () {

    let allWomen = [];
    let currentWoman = null;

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

    function loadData() {
        return fetch('data/women.json')
            .then(res => res.json())
            .then(data => { allWomen = data; return allWomen; })
            .catch(err => { console.error('加载失败:', err); return []; });
    }

    function findPersonById(id) {
        return allWomen.find(w => w.id == id);
    }

    function renderPerson(woman) {
        if (!woman) return;
        currentWoman = woman;

        const lang = window.lang.get();

        // 设置返回按钮文字
        document.getElementById('backLink').innerHTML = titles[lang].back;

        // 设置所有标题
        document.getElementById('bioTitle').innerHTML = titles[lang].bio;
        document.getElementById('worksTitle').innerHTML = titles[lang].works;
        document.getElementById('achievementsTitle').innerHTML = titles[lang].achievements;
        document.getElementById('quotesTitle').innerHTML = titles[lang].quotes;
        document.getElementById('momentsTitle').innerHTML = titles[lang].moments;
        document.getElementById('todayTitle').innerHTML = titles[lang].today;
        document.getElementById('remainingTitle').innerHTML = titles[lang].remaining;
        document.getElementById('knowledgeTitle').innerHTML = titles[lang].knowledge;

        // 设置底部按钮文字
        const browseAllEl = document.querySelector('[data-lang="browseAll"]');
        const backHomeFooterEl = document.querySelector('[data-lang="backHomeFooter"]');
        if (browseAllEl) browseAllEl.innerHTML = titles[lang].browseAll;
        if (backHomeFooterEl) backHomeFooterEl.innerHTML = titles[lang].backHomeFooter;

        // 根据语言选择字段
        const name = lang === 'cn' ? woman.name : (woman.nameEn || woman.name);
        const summary = lang === 'cn' ? woman.summary : (woman.summaryEn || woman.summary);
        const bio = lang === 'cn' ? woman.bio : (woman.bioEn || woman.bio);
        const works = lang === 'cn' ? woman.works : (woman.worksEn || woman.works);
        const achievements = lang === 'cn' ? woman.representativeWorks : (woman.representativeWorksEn || woman.representativeWorks);
        const quotes = lang === 'cn' ? woman.quotes : (woman.quotesEn || woman.quotes);
        const moments = lang === 'cn' ? woman.moments : (woman.momentsEn || woman.moments);
        const today = lang === 'cn' ? woman.today : (woman.todayEn || woman.today);
        const remaining = lang === 'cn' ? woman.remaining : (woman.remainingEn || woman.remaining);
        const country = lang === 'cn' ? woman.country : (woman.countryEn || woman.country);
        const field = lang === 'cn' ? woman.field : (woman.fieldEn || woman.field);
        const icon = fieldIcons[field] || "📌";

        // 更新页面
        document.title = `${name} · 她们·女性档案室`;
        document.getElementById('personName').textContent = name;
        document.getElementById('personEra').textContent = `${woman.era} · ${country}`;
        document.getElementById('personField').innerHTML = `${icon} ${field}`;
        document.getElementById('personSummary').textContent = summary;
        document.getElementById('bioText').textContent = bio;

        document.getElementById('worksList').innerHTML = works && works.length ? works.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        document.getElementById('achievementsList').innerHTML = achievements && achievements.length ? achievements.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        document.getElementById('quotesList').innerHTML = quotes && quotes.length ? quotes.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        document.getElementById('momentsList').innerHTML = moments && moments.length ? moments.map(i => `<li>${i}</li>`).join('') : '<li>暂无 / Not available</li>';
        document.getElementById('todayText').textContent = today || '暂无 / Not available';
        document.getElementById('remainingText').textContent = remaining || '暂无 / Not available';

        // 渲染补充知识
        const additionalKnowledge = woman.additionalKnowledge || [];
        const knowledgeListEl = document.getElementById('knowledgeList');

        if (additionalKnowledge.length === 0) {
            knowledgeListEl.innerHTML = '<div class="empty-message">✨ 暂无补充内容，欢迎分享你知道的故事</div>';
        } else {
            knowledgeListEl.innerHTML = additionalKnowledge.map(item => `
                <div class="knowledge-item">
                    <div class="knowledge-header">
                        <span class="knowledge-author">👤 网友补充</span>
                        <span class="knowledge-date">${item.date || ''}</span>
                    </div>
                    <div class="knowledge-content">${item.content}</div>
                </div>
            `).join('');
        }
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

    // 初始化提交按钮
    function initSubmitButton() {
        const submitBtn = document.getElementById('submitBtn');
        const knowledgeInput = document.getElementById('knowledgeInput');

        if (submitBtn) {
            submitBtn.addEventListener('click', function () {
                const content = knowledgeInput.value.trim();
                if (content === '') {
                    alert('请写下你知道的故事');
                    return;
                }

                if (!currentWoman) return;

                // 腾讯问卷链接
                const formUrl = 'https://wj.qq.com/s2/26198506/c1f9/';
                const fullUrl = `${formUrl}?person=${encodeURIComponent(currentWoman.name)}&content=${encodeURIComponent(content)}`;

                window.open(fullUrl, '_blank');
                alert('感谢你的补充！审核通过后会显示在页面中。');
                knowledgeInput.value = '';
            });
        }
    }

    // 初始化
    loadData().then(() => {
        const personId = getUrlParam('id');

        if (!personId) {
            document.getElementById('personName').textContent = '未找到人物';
            document.getElementById('bioText').textContent = '请通过正确的链接访问人物档案。';
            return;
        }

        const woman = findPersonById(parseInt(personId));

        if (!woman) {
            document.getElementById('personName').textContent = '人物不存在';
            document.getElementById('bioText').textContent = `没有找到 ID 为 ${personId} 的人物。`;
            return;
        }

        renderPerson(woman);
        initLangButtons();
        initSubmitButton();
    });
});