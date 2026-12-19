// ===== 用户状态管理 =====
let currentUser = null;
let dragEnabled = false;
let startX, startY, startTop, startLeft;

// 获取当前用户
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
        renderFloatWindow();
        return currentUser;
    } catch (err) {
        console.error('获取用户失败:', err);
        currentUser = null;
        window.currentUser = null;
        renderFloatWindow();
        return null;
    }
}

// 渲染悬浮窗
function renderFloatWindow() {
    let container = document.getElementById('dragFloatWindow');
    if (!container) {
        container = document.createElement('div');
        container.id = 'dragFloatWindow';
        container.className = 'drag-float-window';
        document.body.appendChild(container);
        initDrag();
        initClickOutside();
    }

    const isLoggedIn = currentUser && currentUser.loggedIn;
    const role = currentUser?.role || '';

    container.innerHTML = `
        <div class="float-avatar-btn" id="floatAvatarBtn">🧘‍♀️</div>
        <div class="float-menu" id="floatMenu">
            ${isLoggedIn ? `
                <div class="float-menu-item" data-action="favorites">
                    <span class="menu-icon">⭐</span> 我的收藏
                </div>
                <div class="float-menu-item" data-action="my-knowledge">
                    <span class="menu-icon">📝</span> 我的补充
                </div>
                <div class="float-menu-item" data-action="my-comments">
                    <span class="menu-icon">💬</span> 我的评论
                </div>
                <div class="float-menu-divider"></div>
                ${role === 'admin' ? `
                    <div class="float-menu-item" data-action="admin">
                        <span class="menu-icon">📋</span> 审核中心
                    </div>
                    <div class="float-menu-divider"></div>
                ` : ''}
                <div class="float-menu-item" data-action="logout">
                    <span class="menu-icon">🚪</span> 退出登录
                </div>
            ` : `
                <div class="float-menu-item" data-action="login">
                    <span class="menu-icon">🔑</span> 登录 / 注册
                </div>
            `}
        </div>
    `;

    document.querySelectorAll('.float-menu-item').forEach(item => {
        item.onclick = (e) => {
            e.stopPropagation();
            const action = item.dataset.action;
            handleMenuAction(action);
            document.getElementById('floatMenu')?.classList.remove('show');
        };
    });

    const avatarBtn = document.getElementById('floatAvatarBtn');
    const menu = document.getElementById('floatMenu');
    if (avatarBtn && menu) {
        avatarBtn.onclick = (e) => {
            e.stopPropagation();
            menu.classList.toggle('show');
        };
    }

    restorePosition();
}

// 处理菜单点击
function handleMenuAction(action) {
    switch(action) {
        case 'login':
            showAuthModal();
            break;
        case 'logout':
            logout();
            break;
        case 'favorites':
            showFavoritesModal();
            break;
        case 'my-knowledge':
            window.location.href = '/my-content.html';
            break;
        case 'my-comments':
            window.location.href = '/my-content.html';
            break;
        case 'admin':
            window.location.href = '/admin.html';
            break;
    }
}

// 拖拽功能
function initDrag() {
    const windowEl = document.getElementById('dragFloatWindow');
    const avatarBtn = document.getElementById('floatAvatarBtn');
    if (!windowEl || !avatarBtn) return;

    avatarBtn.onmousedown = (e) => {
        e.preventDefault();
        dragEnabled = true;
        startX = e.clientX;
        startY = e.clientY;
        startTop = windowEl.offsetTop;
        startLeft = windowEl.offsetLeft;
        windowEl.classList.add('dragging');
        document.body.style.userSelect = 'none';
    };

    document.onmousemove = (e) => {
        if (!dragEnabled) return;
        let newTop = startTop + (e.clientY - startY);
        let newLeft = startLeft + (e.clientX - startX);
        const maxTop = window.innerHeight - 60;
        const maxLeft = window.innerWidth - 60;
        newTop = Math.min(Math.max(newTop, 10), maxTop);
        newLeft = Math.min(Math.max(newLeft, 10), maxLeft);
        windowEl.style.top = newTop + 'px';
        windowEl.style.left = newLeft + 'px';
        windowEl.style.bottom = 'auto';
        windowEl.style.right = 'auto';
    };

    document.onmouseup = () => {
        if (dragEnabled) {
            dragEnabled = false;
            windowEl.classList.remove('dragging');
            document.body.style.userSelect = '';
            savePosition();
        }
    };
}

function savePosition() {
    const windowEl = document.getElementById('dragFloatWindow');
    if (!windowEl) return;
    const top = windowEl.style.top;
    const left = windowEl.style.left;
    if (top && left) {
        localStorage.setItem('floatWindowTop', top);
        localStorage.setItem('floatWindowLeft', left);
    }
}

function restorePosition() {
    const windowEl = document.getElementById('dragFloatWindow');
    if (!windowEl) return;
    const savedTop = localStorage.getItem('floatWindowTop');
    const savedLeft = localStorage.getItem('floatWindowLeft');
    if (savedTop && savedLeft) {
        windowEl.style.top = savedTop;
        windowEl.style.left = savedLeft;
        windowEl.style.bottom = 'auto';
        windowEl.style.right = 'auto';
    } else {
        windowEl.style.top = '20px';
        windowEl.style.left = '20px';
    }
}

function initClickOutside() {
    document.addEventListener('click', (e) => {
        const menu = document.getElementById('floatMenu');
        const avatarBtn = document.getElementById('floatAvatarBtn');
        if (menu && avatarBtn && !avatarBtn.contains(e.target) && !menu.contains(e.target)) {
            menu.classList.remove('show');
        }
    });
}

// 显示我的收藏弹窗（完整版）
async function showFavoritesModal() {
    // 检查登录
    let userId = null;
    try {
        const meRes = await fetch('/api/auth/me');
        const meData = await meRes.json();
        if (!meData.loggedIn) {
            alert('请先登录');
            return;
        }
        userId = meData.userId;
    } catch (err) {
        alert('请先登录');
        return;
    }

    // 创建或获取弹窗
    let modal = document.getElementById('favoritesModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'favoritesModal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    // 显示加载状态
    modal.innerHTML = `
        <div class="favorites-modal-container">
            <div class="favorites-modal-header">
                <h2>⭐ 我的收藏</h2>
                <span class="favorites-modal-close">&times;</span>
            </div>
            <div class="favorites-modal-body">
                <div style="text-align: center; padding: 40px;">加载中...</div>
            </div>
        </div>
    `;
    modal.style.display = 'flex';

    // 关闭按钮
    const closeBtn = modal.querySelector('.favorites-modal-close');
    if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

    try {
        // 获取收藏列表
        const favRes = await fetch('/api/favorite/list');
        const favResult = await favRes.json();
        const favorites = favResult.data || [];

        if (favorites.length === 0) {
            modal.querySelector('.favorites-modal-body').innerHTML = '<div style="text-align: center; padding: 40px;">✨ 暂无收藏内容</div>';
            return;
        }

        // 按类型分组
        const grouped = { person: [], event: [], health: [] };
        favorites.forEach(fav => {
            if (grouped[fav.targetType]) grouped[fav.targetType].push(fav);
        });

        // 获取详情
        const personMap = new Map();
        const eventMap = new Map();
        const healthMap = new Map();

        for (const fav of grouped.person) {
            const res = await fetch(`/api/person/${fav.targetId}`);
            const data = await res.json();
            personMap.set(fav.targetId, data);
        }
        for (const fav of grouped.event) {
            const res = await fetch(`/api/events/${fav.targetId}`);
            const data = await res.json();
            eventMap.set(fav.targetId, data);
        }
        for (const fav of grouped.health) {
            const res = await fetch(`/api/health/${fav.targetId}`);
            const data = await res.json();
            healthMap.set(fav.targetId, data);
        }

        // 生成列表HTML
        let bodyHtml = '';

        // 人物
        if (grouped.person.length > 0) {
            bodyHtml += `<div class="fav-category"><div class="fav-category-title">📌 人物</div>`;
            for (const fav of grouped.person) {
                const p = personMap.get(fav.targetId);
                bodyHtml += `
                    <div class="fav-item">
                        <a href="/person.html?id=${fav.targetId}" target="_blank" style="color:#5a4a3a; text-decoration:none; flex:1;">${escapeHtml(p?.name || '未知')}</a>
                        <button class="fav-unfavorite-btn" data-type="person" data-id="${fav.targetId}">取消收藏</button>
                    </div>
                `;
            }
            bodyHtml += `</div>`;
        }

        // 时事
        if (grouped.event.length > 0) {
            bodyHtml += `<div class="fav-category"><div class="fav-category-title">📰 时事</div>`;
            for (const fav of grouped.event) {
                const e = eventMap.get(fav.targetId);
                bodyHtml += `
                    <div class="fav-item">
                        <a href="/current.html?eventId=${fav.targetId}" style="color:#5a4a3a; text-decoration:none; flex:1;">${escapeHtml(e?.title || '未知')}</a>
                        <button class="fav-unfavorite-btn" data-type="event" data-id="${fav.targetId}">取消收藏</button>
                    </div>
                `;
            }
            bodyHtml += `</div>`;
        }

        // 健康
        if (grouped.health.length > 0) {
            bodyHtml += `<div class="fav-category"><div class="fav-category-title">🌸 健康</div>`;
            for (const fav of grouped.health) {
                const h = healthMap.get(fav.targetId);
                bodyHtml += `
                    <div class="fav-item">
                        <a href="/health.html?id=${fav.targetId}" target="_blank" style="color:#5a4a3a; text-decoration:none; flex:1;">${escapeHtml(h?.title || '未知')}</a>
                        <button class="fav-unfavorite-btn" data-type="health" data-id="${fav.targetId}">取消收藏</button>
                    </div>
                `;
            }
            bodyHtml += `</div>`;
        }

        modal.querySelector('.favorites-modal-body').innerHTML = bodyHtml;

        // 绑定取消收藏按钮
        document.querySelectorAll('.fav-unfavorite-btn').forEach(btn => {
            btn.onclick = async (e) => {
                e.stopPropagation();
                const type = btn.dataset.type;
                const id = btn.dataset.id;
                const res = await fetch('/api/favorite/remove', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ targetType: type, targetId: id })
                });
                const result = await res.json();
                if (result.success) {
                    showFavoritesModal(); // 刷新弹窗
                } else {
                    alert(result.message || '取消收藏失败');
                }
            };
        });

    } catch (err) {
        console.error('加载收藏失败:', err);
        modal.querySelector('.favorites-modal-body').innerHTML = '<div style="text-align: center; padding: 40px;">加载失败，请刷新重试</div>';
    }
}

// 显示登录/注册弹窗
function showAuthModal() {
    let modal = document.getElementById('authModal');
    if (modal) {
        modal.style.display = 'flex';
        return;
    }

    modal = document.createElement('div');
    modal.id = 'authModal';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="auth-modal">
            <span class="close-modal">&times;</span>
            <h2 id="authTitle">登录</h2>
            <div id="authError" class="auth-error"></div>
            <input type="text" id="authUsername" placeholder="用户名" autocomplete="off">
            <input type="password" id="authPassword" placeholder="密码">
            <div id="authNicknameGroup" style="display:none;">
                <input type="text" id="authNickname" placeholder="昵称（选填）">
            </div>
            <button id="authSubmitBtn">登录</button>
            <div class="auth-switch">
                <span id="authSwitchBtn">没有账号？点击注册</span>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    let isLogin = true;
    const title = document.getElementById('authTitle');
    const submitBtn = document.getElementById('authSubmitBtn');
    const switchBtn = document.getElementById('authSwitchBtn');
    const nicknameGroup = document.getElementById('authNicknameGroup');
    const authError = document.getElementById('authError');
    const closeBtn = modal.querySelector('.close-modal');

    closeBtn.onclick = () => modal.style.display = 'none';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

    switchBtn.onclick = () => {
        isLogin = !isLogin;
        if (isLogin) {
            title.textContent = '登录';
            submitBtn.textContent = '登录';
            switchBtn.textContent = '没有账号？点击注册';
            nicknameGroup.style.display = 'none';
        } else {
            title.textContent = '注册';
            submitBtn.textContent = '注册';
            switchBtn.textContent = '已有账号？去登录';
            nicknameGroup.style.display = 'block';
        }
        authError.textContent = '';
    };

    submitBtn.onclick = async () => {
        const username = document.getElementById('authUsername').value.trim();
        const password = document.getElementById('authPassword').value;
        const nickname = document.getElementById('authNickname')?.value.trim();

        if (!username || !password) {
            authError.textContent = '请填写用户名和密码';
            return;
        }

        if (isLogin) {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (data.success) {
                modal.style.display = 'none';
                await fetchCurrentUser();
                location.reload();
            } else {
                authError.textContent = data.message;
            }
        } else {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, nickname })
            });
            const data = await res.json();
            if (data.success) {
                authError.textContent = '注册成功！请登录';
                authError.style.color = '#4a8b6e';
                setTimeout(() => {
                    switchBtn.click();
                }, 1500);
            } else {
                authError.textContent = data.message;
            }
        }
    };

    modal.style.display = 'flex';
}

async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    await fetchCurrentUser();
    location.reload();
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
    fetchCurrentUser();
});