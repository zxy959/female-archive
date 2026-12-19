document.addEventListener('DOMContentLoaded', function () {

    const eventsList = document.getElementById('eventsList');
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    const closeModal = document.querySelector('.close-modal');

    let allEvents = [];
    let currentType = 'all';
    let currentUser = null;

    // 类型图标映射
    const typeIcons = {
        "时事": "📰",
        "政策": "📜",
        "神贴": "💬"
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

    // 加载数据
    function loadData() {
        return fetch('/api/events/list')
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

    // 渲染评论树（递归）
    function renderCommentTree(comment, depth) {
        const indent = depth * 24;
        const canDelete = currentUser && (comment.userId === currentUser.userId || currentUser.role === 'admin');

        let replyInfo = '';
        if (depth > 0 && comment.parentUserName) {
            replyInfo = `<span class="reply-to">回复 @${escapeHtml(comment.parentUserName)}</span>`;
        }

        const repliesId = `replies-${comment.id}`;
        const hasReplies = comment.replies && comment.replies.length > 0;
        const replyCount = hasReplies ? comment.replies.length : 0;

        const likeCount = comment.likeCount || 0;
        const isLiked = comment.isLiked || false;
        const likeBtnClass = isLiked ? 'like-btn liked' : 'like-btn';

        let html = `
        <div class="comment-item depth-${depth}" data-id="${comment.id}" style="margin-left: ${indent}px;">
            <div class="comment-header">
                <span class="comment-user">${escapeHtml(comment.userName || '用户')}</span>
                ${replyInfo}
                <span class="comment-time">${new Date(comment.createTime).toLocaleString()}</span>
                ${canDelete ? `<button class="delete-comment-btn" data-id="${comment.id}">删除</button>` : ''}
            </div>
            <div class="comment-content">${escapeHtml(comment.content)}</div>
            <div class="comment-actions" style="display: flex; justify-content: space-between; align-items: center;">
                <div>
    `;

        if (depth === 0) {
            html += `<button class="reply-btn" data-id="${comment.id}" data-user="${escapeHtml(comment.userName || '用户')}">💬 回复</button>`;
        }

        if (hasReplies) {
            html += `<button class="toggle-replies-btn" data-target="${repliesId}">📌 展开 ${replyCount} 条回复 ▼</button>`;
        }

        html += `
                </div>
                <button class="${likeBtnClass}" data-id="${comment.id}">
                    👍 <span class="like-count">${likeCount}</span>
                </button>
            </div>
            <div id="${repliesId}" class="replies-container" style="display: none;">
    `;

        if (hasReplies) {
            for (const reply of comment.replies) {
                html += renderCommentTree(reply, depth + 1);
            }
        }

        html += `</div></div>`;
        return html;
    }
    // 加载评论列表
    async function loadComments(eventId) {
        try {
            const res = await fetch(`/api/event-comment/list?eventId=${eventId}`);
            const comments = await res.json();

            if (!comments || comments.length === 0) {
                return '<div class="no-comments">✨ 暂无评论，来说两句吧</div>';
            }

            // 获取当前用户点赞状态
            let userLikeMap = new Map();
            if (currentUser) {
                for (const comment of comments) {
                    await collectCommentIds(comment, userLikeMap);
                }
                // 批量查询点赞状态
                for (let [commentId, value] of userLikeMap) {
                    try {
                        const likeRes = await fetch(`/api/comment/like/check/${commentId}`);
                        const likeData = await likeRes.json();
                        userLikeMap.set(commentId, likeData.liked || false);
                    } catch(e) {}
                }
            }

            function setLikeStatus(comment) {
                comment.isLiked = userLikeMap.get(comment.id) || false;
                if (comment.replies) {
                    comment.replies.forEach(reply => setLikeStatus(reply));
                }
            }

            for (const comment of comments) {
                setLikeStatus(comment);
            }

            let html = '';
            for (const comment of comments) {
                html += renderCommentTree(comment, 0);
            }
            return html;
        } catch (err) {
            console.error('加载评论失败:', err);
            return '<div class="no-comments">加载评论失败</div>';
        }
    }

    async function collectCommentIds(comment, map) {
        map.set(comment.id, false);
        if (comment.replies) {
            for (const reply of comment.replies) {
                await collectCommentIds(reply, map);
            }
        }
    }

    // 打开弹窗
    async function openModal(event) {
        const icon = typeIcons[event.type] || "📌";

        let isFavorited = false;
        let starColor = '#aaa';
        let starChar = '☆';

        if (currentUser) {
            try {
                const checkRes = await fetch(`/api/favorite/check?targetType=event&targetId=${event.id}`);
                const checkData = await checkRes.json();
                isFavorited = checkData.favorited || false;
                starColor = isFavorited ? '#f5a623' : '#aaa';
                starChar = isFavorited ? '★' : '☆';
            } catch(e) {}
        }

        const commentsHtml = await loadComments(event.id);

        let commentsSection = `
            <div class="comments-section">
                <h3>💬 评论区</h3>
                <div class="comments-list">
                    ${commentsHtml}
                </div>
        `;

        if (currentUser) {
            commentsSection += `
                <div class="comment-input-area">
                    <textarea id="commentContent" rows="3" placeholder="写下你的想法..."></textarea>
                    <button id="submitCommentBtn" class="submit-comment-btn">发表评论</button>
                </div>
            `;
        } else {
            commentsSection += `<div class="login-to-comment">👉 <a href="#" onclick="showAuthModal(); return false;">登录后</a> 可评论</div>`;
        }
        commentsSection += `</div>`;

        let tipsHtml = '';
        if (event.tips) {
            tipsHtml = `<div class="modal-tips"><strong>💡 小贴士</strong><br>${event.tips}</div>`;
        }

        modalBody.innerHTML = `
            <div class="modal-type-icon">${icon} ${event.type}</div>
            <div class="modal-date">📅 ${event.date}</div>
            <h2 class="modal-title">${event.title}</h2>
            <div class="modal-source">📌 来源：${event.source}</div>
            <div class="modal-content-text">${event.content}</div>
            ${tipsHtml}
            ${commentsSection}
            <div class="modal-actions" style="margin-top: 16px; display: flex; justify-content: flex-end; border-top: 1px solid #f0e8e0; padding-top: 16px;">
                <button class="favorite-btn" data-id="${event.id}" data-type="event" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: ${starColor};">
                    ${starChar}
                </button>
            </div>
        `;
        modal.style.display = 'flex';

        // 收藏按钮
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
                    const res = await fetch('/api/favorite/remove', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ targetType: 'event', targetId: event.id })
                    });
                    const result = await res.json();
                    if (result.success) {
                        currentFavorited = false;
                        favBtn.innerHTML = '☆';
                        favBtn.style.color = '#aaa';
                    } else {
                        alert(result.message || '取消收藏失败');
                    }
                } else {
                    const res = await fetch('/api/favorite/add', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ targetType: 'event', targetId: event.id })
                    });
                    const result = await res.json();
                    if (result.success) {
                        currentFavorited = true;
                        favBtn.innerHTML = '★';
                        favBtn.style.color = '#f5a623';
                    } else {
                        alert(result.message || '收藏失败');
                    }
                }
            };
        }

        // 发表评论
        const submitBtn = document.getElementById('submitCommentBtn');
        if (submitBtn) {
            submitBtn.onclick = async () => {
                const content = document.getElementById('commentContent').value.trim();
                if (!content) {
                    alert('请填写评论内容');
                    return;
                }
                const res = await fetch('/api/event-comment/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ eventId: event.id, content, parentId: null })
                });
                const result = await res.json();
                if (result.success) {
                    alert(result.message);
                    document.getElementById('commentContent').value = '';
                    openModal(event);
                } else {
                    alert(result.message);
                }
            };
        }

        // 删除评论（事件委托）
        document.querySelectorAll('.delete-comment-btn').forEach(btn => {
            btn.onclick = async (e) => {
                e.stopPropagation();
                const commentId = btn.dataset.id;
                const res = await fetch(`/api/event-comment/delete/${commentId}`, { method: 'DELETE' });
                const result = await res.json();
                if (result.success) {
                    openModal(event);
                } else {
                    alert(result.message);
                }
            };
        });

        // 回复按钮（事件委托）
        document.querySelectorAll('.reply-btn').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const parentId = btn.dataset.id;
                const replyToUser = btn.dataset.user;

                // 移除已存在的回复表单
                const existingForm = document.querySelector('.reply-form');
                if (existingForm) existingForm.remove();

                const formHtml = `
                    <div class="reply-form" style="margin-left: 48px; margin-top: 8px;">
                        <textarea id="replyContent" rows="2" placeholder="回复 ${replyToUser}..."></textarea>
                        <div style="margin-top: 8px;">
                            <button class="submit-reply-btn" data-parent="${parentId}">回复</button>
                            <button class="cancel-reply-btn">取消</button>
                        </div>
                    </div>
                `;
                btn.closest('.comment-item').insertAdjacentHTML('afterend', formHtml);

                document.querySelector('.submit-reply-btn').onclick = async () => {
                    const content = document.getElementById('replyContent').value.trim();
                    if (!content) return;
                    const res = await fetch('/api/event-comment/add', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ eventId: event.id, content, parentId: parseInt(parentId) })
                    });
                    const result = await res.json();
                    if (result.success) {
                        openModal(event);
                    } else {
                        alert(result.message);
                    }
                };
                document.querySelector('.cancel-reply-btn').onclick = () => {
                    document.querySelector('.reply-form').remove();
                };
            };
        });

        // 绑定展开/收起回复按钮
        document.querySelectorAll('.toggle-replies-btn').forEach(btn => {
            btn.onclick = () => {
                const targetId = btn.dataset.target;
                const target = document.getElementById(targetId);
                if (target.style.display === 'none') {
                    target.style.display = 'block';
                    btn.innerHTML = btn.innerHTML.replace('展开', '收起').replace('▼', '▲');
                } else {
                    target.style.display = 'none';
                    btn.innerHTML = btn.innerHTML.replace('收起', '展开').replace('▲', '▼');
                }
            };
        });

        // 绑定点赞按钮
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.onclick = async (e) => {
                e.stopPropagation();
                if (!currentUser) {
                    alert('请先登录');
                    return;
                }
                const commentId = btn.dataset.id;
                const res = await fetch(`/api/event-comment/like/${commentId}`, { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                    // 更新点赞数
                    const countSpan = btn.querySelector('.like-count');
                    countSpan.textContent = data.likeCount;
                    // 更新高亮状态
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
    }

    function closeModalFunc() {
        modal.style.display = 'none';
    }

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

    function initModal() {
        if (closeModal) closeModal.addEventListener('click', closeModalFunc);
        window.addEventListener('click', function (event) {
            if (event.target === modal) closeModalFunc();
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && modal.style.display === 'flex') closeModalFunc();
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

    async function init() {
        await fetchCurrentUser();
        await loadData();
        renderEvents();
        initFilterButtons();
        initModal();
        initLangButtons();

        // URL 参数自动打开事件
        const urlParams = new URLSearchParams(window.location.search);
        const eventId = urlParams.get('eventId');
        if (eventId) {
            if (allEvents.length === 0) await loadData();
            const event = allEvents.find(e => e.id == eventId);
            if (event) setTimeout(() => openModal(event), 300);
        }
    }

    init();
});

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}