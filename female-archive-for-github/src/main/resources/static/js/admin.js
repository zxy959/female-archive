let currentUser = null;

async function checkAdmin() {
    try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.loggedIn || data.role !== 'admin') {
            alert('需要管理员权限');
            location.href = '/index.html';
            return;
        }
        currentUser = data;
        loadPendingKnowledge();
        loadPendingComments();
        loadAllReplies();
    } catch (err) {
        alert('请先登录');
        location.href = '/index.html';
    }
}

// ========== 1. 补充知识审核 ==========
async function loadPendingKnowledge() {
    const container = document.getElementById('knowledgeList');
    if (!container) return;

    try {
        const res = await fetch('/api/knowledge/pending');
        const list = await res.json();

        if (list.length === 0) {
            container.innerHTML = '<div class="empty">✨ 暂无待审核补充知识</div>';
            return;
        }

        // 获取人物名称和用户名称
        for (let item of list) {
            try {
                const personRes = await fetch(`/api/person/${item.personId}`);
                const person = await personRes.json();
                item.personName = person.name || `人物${item.personId}`;
            } catch(e) {
                item.personName = `人物${item.personId}`;
            }
            try {
                const userRes = await fetch(`/api/auth/user/${item.userId}`);
                const user = await userRes.json();
                item.userName = user.nickname || user.username || `用户${item.userId}`;
            } catch(e) {
                item.userName = `用户${item.userId}`;
            }
        }

        container.innerHTML = list.map(item => `
            <div class="admin-card">
                <div class="admin-card-header">
                    <span>📖 人物：${escapeHtml(item.personName)}</span>
                    <span>用户：${escapeHtml(item.userName)}</span>
                    <span>${new Date(item.createTime).toLocaleString()}</span>
                </div>
                <div class="admin-card-content">${escapeHtml(item.content)}</div>
                <div class="admin-card-actions">
                    <button class="approve-knowledge-btn" data-id="${item.id}">✅ 通过</button>
                    <button class="reject-knowledge-btn" data-id="${item.id}">❌ 拒绝</button>
                </div>
            </div>
        `).join('');

        bindKnowledgeButtons();
    } catch (err) {
        console.error(err);
        container.innerHTML = '<div class="empty">加载失败，请刷新</div>';
    }
}

function bindKnowledgeButtons() {
    document.querySelectorAll('.approve-knowledge-btn').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.dataset.id;
            await fetch(`/api/knowledge/review/${id}?status=approved`, { method: 'POST' });
            loadPendingKnowledge();
        };
    });
    document.querySelectorAll('.reject-knowledge-btn').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.dataset.id;
            await fetch(`/api/knowledge/review/${id}?status=rejected`, { method: 'POST' });
            loadPendingKnowledge();
        };
    });
}

// ========== 2. 一级评论审核 ==========
async function loadPendingComments() {
    const container = document.getElementById('pendingCommentsList');
    if (!container) return;

    try {
        const res = await fetch('/api/event-comment/pending');
        const list = await res.json();

        if (list.length === 0) {
            container.innerHTML = '<div class="empty">✨ 暂无待审核一级评论</div>';
            return;
        }

        // 获取事件标题和用户名称
        for (let item of list) {
            try {
                const eventRes = await fetch(`/api/events/${item.eventId}`);
                const event = await eventRes.json();
                item.eventTitle = event.title || `事件${item.eventId}`;
            } catch(e) {
                item.eventTitle = `事件${item.eventId}`;
            }
            try {
                const userRes = await fetch(`/api/auth/user/${item.userId}`);
                const user = await userRes.json();
                item.userName = user.nickname || user.username || `用户${item.userId}`;
            } catch(e) {
                item.userName = `用户${item.userId}`;
            }
        }

        container.innerHTML = list.map(item => `
            <div class="admin-card">
                <div class="admin-card-header">
                    <span>💬 事件：${escapeHtml(item.eventTitle)}</span>
                    <span>用户：${escapeHtml(item.userName)}</span>
                    <span>${new Date(item.createTime).toLocaleString()}</span>
                </div>
                <div class="admin-card-content">${escapeHtml(item.content)}</div>
                <div class="admin-card-actions">
                    <button class="approve-comment-btn" data-id="${item.id}">✅ 通过</button>
                    <button class="reject-comment-btn" data-id="${item.id}">❌ 拒绝</button>
                </div>
            </div>
        `).join('');

        bindCommentButtons();
    } catch (err) {
        container.innerHTML = '<div class="empty">加载失败，请刷新</div>';
    }
}

function bindCommentButtons() {
    document.querySelectorAll('.approve-comment-btn').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.dataset.id;
            await fetch(`/api/event-comment/review/${id}?status=approved`, { method: 'POST' });
            loadPendingComments();
        };
    });
    document.querySelectorAll('.reject-comment-btn').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.dataset.id;
            await fetch(`/api/event-comment/review/${id}?status=rejected`, { method: 'POST' });
            loadPendingComments();
        };
    });
}

// ========== 3. 二级回复管理 ==========
async function loadAllReplies() {
    const container = document.getElementById('repliesList');
    if (!container) return;

    try {
        const res = await fetch('/api/event-comment/replies');
        const list = await res.json();

        if (list.length === 0) {
            container.innerHTML = '<div class="empty">✨ 暂无二级回复</div>';
            return;
        }

        // 获取事件标题、用户名称、父评论用户
        for (let item of list) {
            try {
                const eventRes = await fetch(`/api/events/${item.eventId}`);
                const event = await eventRes.json();
                item.eventTitle = event.title || `事件${item.eventId}`;
            } catch(e) {
                item.eventTitle = `事件${item.eventId}`;
            }
            try {
                const userRes = await fetch(`/api/auth/user/${item.userId}`);
                const user = await userRes.json();
                item.userName = user.nickname || user.username || `用户${item.userId}`;
            } catch(e) {
                item.userName = `用户${item.userId}`;
            }
        }

        container.innerHTML = list.map(item => `
            <div class="admin-card reply-card">
                <div class="admin-card-header">
                    <span>💬 事件：${escapeHtml(item.eventTitle)}</span>
                    <span>用户：${escapeHtml(item.userName)}</span>
                    <span>${new Date(item.createTime).toLocaleString()}</span>
                </div>
                <div class="admin-card-content">
                    ↳ 回复 @${escapeHtml(item.parentUserName)}：${escapeHtml(item.content)}
                </div>
                <div class="admin-card-actions">
                    <button class="delete-reply-btn" data-id="${item.id}">🗑️ 删除</button>
                </div>
            </div>
        `).join('');

        bindDeleteReplyButtons();
    } catch (err) {
        container.innerHTML = '<div class="empty">加载失败，请刷新</div>';
    }
}

function bindDeleteReplyButtons() {
    document.querySelectorAll('.delete-reply-btn').forEach(btn => {
        btn.onclick = async () => {
            const id = btn.dataset.id;
            await fetch(`/api/event-comment/reply/${id}`, { method: 'DELETE' });
            loadAllReplies();
        };
    });
}

// Tab 切换
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
        const tab = btn.dataset.tab;
        document.getElementById(`${tab}Panel`).classList.add('active');
        if (tab === 'knowledge') loadPendingKnowledge();
        else if (tab === 'pending') loadPendingComments();
        else if (tab === 'replies') loadAllReplies();
    });
});

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', checkAdmin);