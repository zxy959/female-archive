// 主页双语文本映射
const texts = {
    mainTitle: {
        cn: "她们·女性档案室",
        en: "Her Archive"
    },
    mainSubtitle: {
        cn: "记录古今中外那些值得被记住的女性",
        en: "Remembering women worth remembering, from past to present"
    },
    btnArchive: {
        cn: "📖 进入档案库",
        en: "📖 Enter Archive"
    },
    btnRandom: {
        cn: "🎲 每日随机推荐",
        en: "🎲 Random Recommendation"
    },
    currentTitle: {
        cn: "女性时事视野",
        en: "Women in Current Events"
    },
    currentSubtitle: {
        cn: "关注女性相关的时事与声音",
        en: "Following women-related news and voices"
    },
    btnCurrent: {
        cn: "📡 女性时事视野",
        en: "📡 Women in Current Events"
    },
    healthTitle: {
        cn: "女性知识科普",
        en: "Women's Health & Knowledge"
    },
    healthSubtitle: {
        cn: "身心知识，让女性更了解自己",
        en: "Body and mind knowledge, helping women understand themselves"
    },
    btnHealth: {
        cn: "🍃 女性知识科普",
        en: "🍃 Women's Health & Knowledge"
    },
    footer1: {
        cn: "每一位女性都值得被记录 · 持续更新中",
        en: "Every woman deserves to be remembered · Continuously updated"
    },
    footer2: {
        cn: "内容整理自公开资料 | 仅用于学习交流",
        en: "Content compiled from public sources | For educational purposes only"
    }
};

let allWomen = [];
let currentQuoteIndex = 0;
let quoteInterval = null;
let currentShuffledQuotes = []; // 存储打乱后的名言列表
let currentLang = 'cn'; // 当前语言

// 洗牌算法（Fisher-Yates）
function shuffleArray(arr) {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// 生成名言列表（根据当前语言）
function generateQuoteList() {
    const quotes = [];
    allWomen.forEach(woman => {
        if (currentLang === 'cn') {
            if (woman.quotes && woman.quotes.length > 0) {
                woman.quotes.forEach(quote => {
                    quotes.push({
                        text: quote,
                        author: woman.name
                    });
                });
            }
        } else {
            if (woman.quotesEn && woman.quotesEn.length > 0) {
                woman.quotesEn.forEach(quote => {
                    quotes.push({
                        text: quote,
                        author: woman.nameEn || woman.name
                    });
                });
            } else if (woman.quotes && woman.quotes.length > 0) {
                // 如果没有英文名言，用中文代替
                woman.quotes.forEach(quote => {
                    quotes.push({
                        text: quote,
                        author: woman.nameEn || woman.name
                    });
                });
            }
        }
    });
    return quotes;
}

// 重新洗牌并重置索引
function reshuffleAndReset() {
    const quotes = generateQuoteList();
    if (quotes.length === 0) {
        currentShuffledQuotes = [];
        return false;
    }
    currentShuffledQuotes = shuffleArray(quotes);
    currentQuoteIndex = 0;
    return true;
}

// 获取下一条名言（洗牌式）
function getNextQuote() {
    // 如果没有名言列表或列表为空，返回null
    if (!currentShuffledQuotes || currentShuffledQuotes.length === 0) {
        return null;
    }

    // 如果当前索引已经到末尾，重新洗牌
    if (currentQuoteIndex >= currentShuffledQuotes.length) {
        reshuffleAndReset();
    }

    const quote = currentShuffledQuotes[currentQuoteIndex];
    currentQuoteIndex++;
    return quote;
}

// 更新轮播显示
function updateCarousel() {
    const quote = getNextQuote();

    const quoteEl = document.getElementById('quoteText');
    if (quoteEl && quote) {
        quoteEl.innerHTML = `“${quote.text}” —— ${quote.author}`;
    } else if (quoteEl) {
        const defaultText = currentLang === 'cn'
            ? '“每一位女性都值得被记住。” —— 她们·女性档案室'
            : '“Every woman deserves to be remembered.” —— Her Archive';
        quoteEl.innerHTML = defaultText;
    }

    // 更新轮播点（如果有的话）
    updateDots();
}

// 更新轮播点
function updateDots() {
    const dotsContainer = document.getElementById('quoteDots');
    if (!dotsContainer) return;

    const total = currentShuffledQuotes.length;
    if (total === 0) {
        dotsContainer.innerHTML = '';
        return;
    }

    // 计算当前是第几张（洗牌后的位置）
    const currentPosition = currentQuoteIndex - 1;

    dotsContainer.innerHTML = '';
    for (let i = 0; i < Math.min(total, 10); i++) {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        if (i === currentPosition) dot.classList.add('active');
        dot.addEventListener('click', () => {
            // 点击点跳转到对应位置
            if (i < total && i !== currentPosition) {
                currentQuoteIndex = i + 1;
                updateCarousel();
                resetInterval();
            }
        });
        dotsContainer.appendChild(dot);
    }

    // 如果名言数量超过10，显示省略号提示
    if (total > 10) {
        const ellipsis = document.createElement('span');
        ellipsis.textContent = '...';
        ellipsis.style.color = '#d4c5b8';
        ellipsis.style.fontSize = '0.7rem';
        ellipsis.style.marginLeft = '4px';
        dotsContainer.appendChild(ellipsis);
    }
}

// 重置轮播计时
function resetInterval() {
    if (quoteInterval) clearInterval(quoteInterval);
    if (currentShuffledQuotes.length > 0) {
        quoteInterval = setInterval(() => {
            updateCarousel();
        }, 5000);
    }
}

// 语言切换时重新加载名言列表
function reloadQuotesForLanguage() {
    if (allWomen.length === 0) return;

    // 重新生成并洗牌
    const success = reshuffleAndReset();
    if (success) {
        updateCarousel();
        resetInterval();
    } else {
        const quoteEl = document.getElementById('quoteText');
        if (quoteEl) {
            const defaultText = currentLang === 'cn'
                ? '“每一位女性都值得被记住。” —— 她们·女性档案室'
                : '“Every woman deserves to be remembered.” —— Her Archive';
            quoteEl.innerHTML = defaultText;
        }
    }
}

// 加载女性数据
function loadWomenData() {
    return fetch('data/women.json')
        .then(res => res.json())
        .then(data => {
            allWomen = data;
            return allWomen;
        })
        .catch(err => {
            console.error('加载数据失败:', err);
            return [];
        });
}

// 应用翻译（首页文字）
function applyTranslation() {
    const lang = window.lang.get();
    currentLang = lang;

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

    // 语言切换后重新加载名言
    if (allWomen.length > 0) {
        reloadQuotesForLanguage();
    }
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
document.addEventListener('DOMContentLoaded', async function () {
    // 先应用翻译
    applyTranslation();

    // 加载数据
    await loadWomenData();

    // 初始化名言轮播
    if (allWomen.length > 0) {
        reloadQuotesForLanguage();
    } else {
        const quoteEl = document.getElementById('quoteText');
        if (quoteEl) {
            quoteEl.innerHTML = '“加载中...请稍后”';
        }
    }

    // 初始化语言按钮
    initLangButtons();
});