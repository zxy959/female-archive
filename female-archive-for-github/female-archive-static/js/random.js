document.addEventListener('DOMContentLoaded', function () {

    const randomAgainBtn = document.getElementById('randomAgainBtn');
    let allWomen = [];

    // 更新页面文字（根据语言）
    function updateTexts() {
        const lang = window.lang.get();

        const backHomeLink = document.getElementById('backHomeLink');
        const titleText = document.getElementById('titleText');
        const browseAllLink = document.getElementById('browseAllLink');
        const loadingText = document.getElementById('loadingText');
        const randomAgainBtn = document.getElementById('randomAgainBtn');

        if (backHomeLink) {
            backHomeLink.innerHTML = lang === 'cn' ? '← 返回首页' : '← Back to Home';
        }
        if (titleText) {
            titleText.innerHTML = lang === 'cn' ? '🎲 每日随机推荐' : '🎲 Random Recommendation';
        }
        if (browseAllLink) {
            browseAllLink.innerHTML = lang === 'cn' ? '📖 浏览全部档案库' : '📖 Browse All Archives';
        }
        if (loadingText) {
            loadingText.innerHTML = lang === 'cn' ? '加载中...' : 'Loading...';
        }
        if (randomAgainBtn) {
            randomAgainBtn.innerHTML = lang === 'cn' ? '🎲 再随机一位' : '🎲 Random Again';
        }
    }

    // 获取人物详情页路径（跳转到通用详情页）
    function getPersonPagePath(woman) {
        return `person.html?id=${woman.id}`;
    }

    // 随机跳转
    function randomRedirect() {
        if (allWomen.length === 0) return;
        const randomIndex = Math.floor(Math.random() * allWomen.length);
        const randomWoman = allWomen[randomIndex];
        window.location.href = getPersonPagePath(randomWoman);
    }

    // 加载数据
    function loadData() {
        fetch('data/women.json')
            .then(response => response.json())
            .then(data => {
                allWomen = data;
                if (allWomen.length > 0) {
                    // 延迟0.5秒跳转，让用户看到加载动画
                    setTimeout(() => {
                        randomRedirect();
                    }, 500);
                } else {
                    const randomContent = document.getElementById('randomContent');
                    if (randomContent) {
                        const lang = window.lang.get();
                        randomContent.innerHTML = `<div class="loading">${lang === 'cn' ? '暂无人物数据' : 'No data available'}</div>`;
                    }
                }
            })
            .catch(error => {
                console.error('加载失败:', error);
                const randomContent = document.getElementById('randomContent');
                if (randomContent) {
                    randomContent.innerHTML = '<div class="loading">加载失败，请刷新页面重试</div>';
                }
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

    // 初始化页面
    updateTexts();
    initLangButtons();
    loadData();

    // 按钮点击（再随机一位）
    if (randomAgainBtn) {
        randomAgainBtn.addEventListener('click', randomRedirect);
    }
});