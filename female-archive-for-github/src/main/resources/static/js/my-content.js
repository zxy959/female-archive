let currentUser = null;

async function checkLogin() {
    try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.loggedIn) {
            alert('请先登录');
            location.href = '/index.html';
            return false;
        }
        currentUser = data;
        return true;
    } catch (err) {
        alert('请先登录');
        location.href = '/index.html';
        return false;
    }
}

async function loadMyKnowledge() {
    const container = document.getElementById('knowledgeList');
    try {
        const res = await fetch('/api/knowledge/user/knowledge');
        const items = await res.json();

        if (items.length === 0) {
            container.innerHTML = '<div class="empty-message">✨ 暂无补充内容</div>';
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="content-card" data-id="${item.id}">
                <div class="card-title">📖 关于 人物ID: ${item.personId}</div>
                <div class="card-content">${escapeHtml(item.content)}</div>
                <div class="card-meta">
                    <span>${new Date(item.createTime).toLocaleString()}</span>
                    <span>状态：${item.status === 'approved' ? '✅ 已通过' : '⏳ 审核中'}</span>
                    <button class="delete-btn" data-id="${item.id}" data-type="knowledge">删除</button>
                </div>
            </div>
        `).join('');

        bindDeleteButtons();
    } catch (err) {
        console.error(err);
        container.innerHTML = '<div class="empty-message">加载失败，请刷新</div>';
    }
}

async function loadMyComments() {
    const container = document.getElementById('commentList');
    try {
        const res = await fetch('/api/event-comment/user/comments');
        const items = await res.json();

        if (items.length === 0) {
            container.innerHTML = '<div class="empty-message">✨ 暂无评论</div>';
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="content-card" data-id="${item.id}">
                <div class="card-title">💬 评论了 事件ID: ${item.eventId}</div>
                <div class="card-content">${escapeHtml(item.content)}</div>
                <div class="card-meta">
                    <span>${new Date(item.createTime).toLocaleString()}</span>
                    <span>状态：${item.status === 'approved' ? '✅ 已通过' : '⏳ 审核中'}</span>
                    <button class="delete-btn" data-id="${item.id}" data-type="comment">删除</button>
                </div>
            </div>
        `).join('');

        bindDeleteButtons();
    } catch (err) {
        console.error(err);
        container.innerHTML = '<div class="empty-message">加载失败，请刷新</div>';
    }
}

async function bindDeleteButtons() {
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.dataset.id;
            const type = btn.dataset.type;
            if (!confirm('确定要删除吗？')) return;

            const url = type === 'knowledge' ? `/api/knowledge/${id}` : `/api/event-comment/delete/${id}`;
            const res = await fetch(url, { method: 'DELETE' });
            const result = await res.json();
            if (result.success) {
                if (type === 'knowledge') loadMyKnowledge();
                else loadMyComments();
            } else {
                alert(result.message);
            }
        };
    });
}

// Tab 切换
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.content-panel').forEach(p => p.classList.remove('active'));
        const tab = btn.dataset.tab;
        document.getElementById(`${tab}Panel`).classList.add('active');
        if (tab === 'knowledge') loadMyKnowledge();
        else loadMyComments();
    });
});

async function init() {
    const loggedIn = await checkLogin();
    if (!loggedIn) return;
    loadMyKnowledge();
}

init();

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}