// 主页文本映射（本站固定中文）
const texts = {
    mainTitle: { cn: "她们·女性档案室", en: "Her Archive" },
    mainSubtitle: { cn: "记录古今中外那些值得被记住的女性", en: "Remembering women worth remembering, from past to present" },
    btnArchive: { cn: "📖 进入档案库", en: "📖 Enter Archive" },
    btnRandom: { cn: "🎲 每日随机推荐", en: "🎲 Random Recommendation" },
    currentTitle: { cn: "女性时事视野", en: "Women in Current Events" },
    currentSubtitle: { cn: "关注女性相关的时事与声音", en: "Following women-related news and voices" },
    btnCurrent: { cn: "📡 女性时事视野", en: "📡 Women in Current Events" },
    healthTitle: { cn: "女性知识科普", en: "Women's Health & Knowledge" },
    healthSubtitle: { cn: "身心知识，让女性更了解自己", en: "Body and mind knowledge, helping women understand themselves" },
    btnHealth: { cn: "🍃 女性知识科普", en: "🍃 Women's Health & Knowledge" },
    footer1: { cn: "每一位女性都值得被记录 · 持续更新中", en: "Every woman deserves to be remembered · Continuously updated" },
    footer2: { cn: "内容整理自公开资料 | 仅用于学习交流", en: "Content compiled from public sources | For educational purposes only" }
};

let allWomen = [];
let currentQuoteIndex = 0;
let quoteInterval = null;
let currentQuotes = []; // 名言列表（含人物 id）
let currentLang = 'cn'; // 固定中文

// 生成名言列表（固定中文，每条带人物 id）
function generateQuoteList() {
    const quotes = [];
    allWomen.forEach(woman => {
        if (woman.quotes && woman.quotes.length > 0) {
            woman.quotes.forEach(quote => {
                quotes.push({
                    text: quote,
                    author: woman.name,
                    personId: woman.id
                });
            });
        }
    });
    return quotes;
}

// 渲染指定索引的名言（点击圆点用）
function renderQuote(index) {
    const quoteEl = document.getElementById('quoteText');
    if (!quoteEl) return;
    const quote = currentQuotes[index];
    if (quote) {
        const url = `person.html?id=${quote.personId}`;
        quoteEl.innerHTML =
            `<a class="quote-text-link" href="${url}" title="查看人物卡片">“${quote.text}”</a>` +
            `<a class="quote-author-link" href="${url}" title="查看人物卡片">—— ${quote.author}</a>`;
    } else {
        quoteEl.innerHTML = '“每一位女性都值得被记住。” —— 她们·女性档案室';
    }
    updateDots();
}

// 播放下一条（顺序循环，不洗牌）
function nextQuote() {
    if (!currentQuotes || currentQuotes.length === 0) return;
    currentQuoteIndex = (currentQuoteIndex + 1) % currentQuotes.length;
    renderQuote(currentQuoteIndex);
}

// 更新轮播点（索引与当前名言一一对应）
function updateDots() {
    const dotsContainer = document.getElementById('quoteDots');
    if (!dotsContainer) return;

    const total = currentQuotes.length;
    if (total === 0) {
        dotsContainer.innerHTML = '';
        return;
    }

    dotsContainer.innerHTML = '';
    for (let i = 0; i < total; i++) {
        const dot = document.createElement('span');
        dot.classList.add('dot');
        if (i === currentQuoteIndex) dot.classList.add('active');
        dot.addEventListener('click', () => {
            if (i !== currentQuoteIndex) {
                currentQuoteIndex = i;
                renderQuote(i);
                resetInterval();
            }
        });
        dotsContainer.appendChild(dot);
    }
}

// 重置轮播计时
function resetInterval() {
    if (quoteInterval) clearInterval(quoteInterval);
    if (currentQuotes.length > 0) {
        quoteInterval = setInterval(() => {
            nextQuote();
        }, 5000);
    }
}

// 初始化名言轮播
function initQuotes() {
    if (allWomen.length === 0) return;
    currentQuotes = generateQuoteList();
    if (currentQuotes.length > 0) {
        currentQuoteIndex = 0;
        renderQuote(0);
        resetInterval();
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

// 应用翻译（本站固定中文）
function applyTranslation() {
    const lang = 'cn';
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
}

// 页面初始化
document.addEventListener('DOMContentLoaded', async function () {
    applyTranslation();
    await loadWomenData();
    if (allWomen.length > 0) {
        initQuotes();
    } else {
        const quoteEl = document.getElementById('quoteText');
        if (quoteEl) quoteEl.innerHTML = '“加载中...请稍后”';
    }
});
