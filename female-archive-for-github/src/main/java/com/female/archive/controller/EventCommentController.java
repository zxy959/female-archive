package com.female.archive.controller;

import com.female.archive.entity.CommentLike;
import com.female.archive.entity.EventComment;
import com.female.archive.entity.User;
import com.female.archive.repository.CommentLikeRepository;
import com.female.archive.repository.EventCommentRepository;
import com.female.archive.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/event-comment")
public class EventCommentController {

    private final EventCommentRepository commentRepository;
    private final UserRepository userRepository;
    private final CommentLikeRepository likeRepository;

    public EventCommentController(EventCommentRepository commentRepository,
                                  UserRepository userRepository,
                                  CommentLikeRepository likeRepository) {
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.likeRepository = likeRepository;
    }

    // 获取某事件的评论（树形结构）
    @GetMapping("/list")
    public List<EventComment> getComments(@RequestParam Long eventId, HttpSession session) {
        Long currentUserId = (Long) session.getAttribute("userId");

        // 使用按点赞数排序的方法
        List<EventComment> topComments = commentRepository.findByEventIdAndParentIdIsNullAndStatusOrderByLikeCountDescCreateTimeDesc(eventId, "approved");

        // 获取所有用户信息
        Map<Long, String> userNames = new HashMap<>();

        // 收集所有评论ID用于批量查询点赞状态
        List<Long> allCommentIds = new ArrayList<>();

        // 为每个一级评论加载回复
        for (EventComment comment : topComments) {
            // 设置用户名
            if (comment.getUserId() != null && !userNames.containsKey(comment.getUserId())) {
                userRepository.findById(comment.getUserId()).ifPresent(u -> userNames.put(comment.getUserId(), u.getNickname() != null ? u.getNickname() : u.getUsername()));
            }
            comment.setUserName(userNames.get(comment.getUserId()));
            allCommentIds.add(comment.getId());

            List<EventComment> replies = commentRepository.findByParentIdOrderByCreateTimeAsc(comment.getId());
            for (EventComment reply : replies) {
                if (reply.getUserId() != null && !userNames.containsKey(reply.getUserId())) {
                    userRepository.findById(reply.getUserId()).ifPresent(u -> userNames.put(reply.getUserId(), u.getNickname() != null ? u.getNickname() : u.getUsername()));
                }
                reply.setUserName(userNames.get(reply.getUserId()));
                reply.setParentUserName(comment.getUserName());
                allCommentIds.add(reply.getId());
            }
            comment.setReplies(replies);
        }

        // 批量查询点赞状态
        Set<Long> likedCommentIds = new HashSet<>();
        if (currentUserId != null && !allCommentIds.isEmpty()) {
            for (Long commentId : allCommentIds) {
                if (likeRepository.findByUserIdAndTargetTypeAndTargetId(currentUserId, "comment", commentId).isPresent()) {
                    likedCommentIds.add(commentId);
                }
            }
        }

        // 设置点赞状态
        for (EventComment comment : topComments) {
            comment.setIsLiked(likedCommentIds.contains(comment.getId()));
            if (comment.getReplies() != null) {
                for (EventComment reply : comment.getReplies()) {
                    reply.setIsLiked(likedCommentIds.contains(reply.getId()));
                }
            }
        }

        return topComments;
    }

    // 发表评论或回复
    @PostMapping("/add")
    public Map<String, Object> addComment(@RequestBody CommentRequest request, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        EventComment comment = new EventComment();
        comment.setEventId(request.getEventId());
        comment.setUserId(userId);
        comment.setContent(request.getContent());
        comment.setParentId(request.getParentId());
        comment.setCreateTime(LocalDateTime.now());
        comment.setLikeCount(0);

        // 一级评论需要审核，二级回复直接通过
        if (request.getParentId() == null) {
            comment.setStatus("pending");
        } else {
            comment.setStatus("approved");
        }

        commentRepository.save(comment);

        result.put("success", true);
        result.put("message", request.getParentId() == null ? "评论已提交，审核通过后会显示" : "回复成功");
        return result;
    }

    // 删除评论（本人或管理员）
    @DeleteMapping("/delete/{id}")
    @Transactional
    public Map<String, Object> deleteComment(@PathVariable Long id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        String role = (String) session.getAttribute("role");

        EventComment comment = commentRepository.findById(id).orElse(null);
        if (comment == null) {
            result.put("success", false);
            result.put("message", "评论不存在");
            return result;
        }

        if (!comment.getUserId().equals(userId) && !"admin".equals(role)) {
            result.put("success", false);
            result.put("message", "无权删除");
            return result;
        }

        // 删除该评论的所有点赞记录
        likeRepository.deleteByTargetTypeAndTargetId("comment", id);

        commentRepository.deleteById(id);
        result.put("success", true);
        return result;
    }

    // 点赞/取消点赞评论
    @PostMapping("/like/{id}")
    public Map<String, Object> likeComment(@PathVariable Long id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        EventComment comment = commentRepository.findById(id).orElse(null);
        if (comment == null) {
            result.put("success", false);
            result.put("message", "评论不存在");
            return result;
        }

        // 检查是否已点赞
        Optional<CommentLike> existingLike = likeRepository.findByUserIdAndTargetTypeAndTargetId(userId, "comment", id);

        if (existingLike.isPresent()) {
            // 取消点赞
            likeRepository.delete(existingLike.get());
            comment.setLikeCount(comment.getLikeCount() - 1);
            commentRepository.save(comment);
            result.put("isLiked", false);
        } else {
            // 添加点赞
            CommentLike like = new CommentLike();
            like.setUserId(userId);
            like.setTargetType("comment");
            like.setTargetId(id);
            like.setCreateTime(LocalDateTime.now());
            likeRepository.save(like);
            comment.setLikeCount(comment.getLikeCount() + 1);
            commentRepository.save(comment);
            result.put("isLiked", true);
        }

        result.put("success", true);
        result.put("likeCount", comment.getLikeCount());
        return result;
    }

    // 检查是否已点赞
    @GetMapping("/like/check/{id}")
    public Map<String, Object> checkLiked(@PathVariable Long id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("liked", false);
            return result;
        }

        boolean liked = likeRepository.findByUserIdAndTargetTypeAndTargetId(userId, "comment", id).isPresent();
        result.put("liked", liked);
        return result;
    }

    // 获取待审核的一级评论
    @GetMapping("/pending")
    public List<EventComment> getPendingComments() {
        List<EventComment> pendingComments = commentRepository.findByParentIdIsNullAndStatusOrderByCreateTimeDesc("pending");

        for (EventComment comment : pendingComments) {
            userRepository.findById(comment.getUserId()).ifPresent(u -> {
                comment.setUserName(u.getNickname() != null ? u.getNickname() : u.getUsername());
            });
        }
        return pendingComments;
    }

    // 审核一级评论（通过/拒绝）
    @PostMapping("/review/{id}")
    public Map<String, Object> reviewComment(@PathVariable Long id, @RequestParam String status) {
        Map<String, Object> result = new HashMap<>();
        EventComment comment = commentRepository.findById(id).orElse(null);
        if (comment == null) {
            result.put("success", false);
            result.put("message", "评论不存在");
            return result;
        }
        comment.setStatus(status);
        commentRepository.save(comment);
        result.put("success", true);
        return result;
    }

    // 获取所有二级回复（用于管理）
    @GetMapping("/replies")
    public List<EventComment> getAllReplies() {
        List<EventComment> replies = commentRepository.findByParentIdIsNotNullOrderByCreateTimeDesc();

        for (EventComment reply : replies) {
            userRepository.findById(reply.getUserId()).ifPresent(u -> {
                reply.setUserName(u.getNickname() != null ? u.getNickname() : u.getUsername());
            });
            commentRepository.findById(reply.getParentId()).ifPresent(parent -> {
                userRepository.findById(parent.getUserId()).ifPresent(u -> {
                    reply.setParentUserName(u.getNickname() != null ? u.getNickname() : u.getUsername());
                });
            });
        }
        return replies;
    }

    // 删除二级回复（管理员专用）
    @DeleteMapping("/reply/{id}")
    public Map<String, Object> deleteReply(@PathVariable Long id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        String role = (String) session.getAttribute("role");
        if (!"admin".equals(role)) {
            result.put("success", false);
            result.put("message", "无权删除");
            return result;
        }

        EventComment comment = commentRepository.findById(id).orElse(null);
        if (comment == null) {
            result.put("success", false);
            result.put("message", "记录不存在");
            return result;
        }

        commentRepository.deleteById(id);
        result.put("success", true);
        return result;
    }

    // 获取当前用户的评论
    @GetMapping("/user/comments")
    public List<EventComment> getUserComments(HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) return new ArrayList<>();
        return commentRepository.findByUserIdOrderByCreateTimeDesc(userId);
    }

    public static class CommentRequest {
        private Long eventId;
        private String content;
        private Long parentId;

        public Long getEventId() { return eventId; }
        public void setEventId(Long eventId) { this.eventId = eventId; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public Long getParentId() { return parentId; }
        public void setParentId(Long parentId) { this.parentId = parentId; }
    }
}