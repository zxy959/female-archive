package com.female.archive.controller;

import com.female.archive.entity.CommentLike;
import com.female.archive.entity.Knowledge;
import com.female.archive.repository.CommentLikeRepository;
import com.female.archive.repository.KnowledgeRepository;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/knowledge")
public class KnowledgeController {

    private final KnowledgeRepository knowledgeRepository;
    private final CommentLikeRepository likeRepository;

    // 修改构造函数，添加 likeRepository 参数
    public KnowledgeController(KnowledgeRepository knowledgeRepository,
                               CommentLikeRepository likeRepository) {
        this.knowledgeRepository = knowledgeRepository;
        this.likeRepository = likeRepository;
    }

    // 获取某个人物的补充知识（已通过的）
    @GetMapping("/list")
    public List<Knowledge> getKnowledge(@RequestParam Long personId) {
        return knowledgeRepository.findByPersonIdAndStatusOrderByLikeCountDescCreateTimeDesc(personId, "approved");
    }

    // 提交补充知识
    @PostMapping("")
    public Map<String, Object> addKnowledge(@RequestBody KnowledgeRequest request, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        Knowledge knowledge = new Knowledge();
        knowledge.setPersonId(request.getPersonId());
        knowledge.setUserId(userId);
        knowledge.setContent(request.getContent());
        knowledge.setNickname(request.getNickname() != null ? request.getNickname() : "网友补充");
        knowledge.setStatus("pending");
        knowledge.setCreateTime(LocalDateTime.now());
        knowledgeRepository.save(knowledge);

        result.put("success", true);
        result.put("message", "补充已提交，审核通过后会显示");
        return result;
    }

    // 获取待审核的补充知识
    @GetMapping("/pending")
    public List<Knowledge> getPendingKnowledge() {
        return knowledgeRepository.findByStatusOrderByCreateTimeDesc("pending");
    }

    // 审核补充知识（通过/拒绝）
    @PostMapping("/review/{id}")
    public Map<String, Object> reviewKnowledge(@PathVariable Long id, @RequestParam String status) {
        Map<String, Object> result = new HashMap<>();
        Knowledge knowledge = knowledgeRepository.findById(id).orElse(null);
        if (knowledge == null) {
            result.put("success", false);
            result.put("message", "记录不存在");
            return result;
        }
        knowledge.setStatus(status);
        knowledgeRepository.save(knowledge);
        result.put("success", true);
        return result;
    }

    // 删除补充知识（本人或管理员）
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteKnowledge(@PathVariable Long id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        String role = (String) session.getAttribute("role");

        Knowledge knowledge = knowledgeRepository.findById(id).orElse(null);
        if (knowledge == null) {
            result.put("success", false);
            result.put("message", "记录不存在");
            return result;
        }

        if (!knowledge.getUserId().equals(userId) && !"admin".equals(role)) {
            result.put("success", false);
            result.put("message", "无权删除");
            return result;
        }

        knowledgeRepository.deleteById(id);
        result.put("success", true);
        return result;
    }

    public static class KnowledgeRequest {
        private Long personId;
        private String content;
        private String nickname;

        public Long getPersonId() { return personId; }
        public void setPersonId(Long personId) { this.personId = personId; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public String getNickname() { return nickname; }
        public void setNickname(String nickname) { this.nickname = nickname; }
    }

    @GetMapping("/user/knowledge")
    public List<Knowledge> getUserKnowledge(HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) return new ArrayList<>();
        return knowledgeRepository.findByUserIdOrderByCreateTimeDesc(userId);
    }


    // 点赞/取消点赞补充知识
    @PostMapping("/like/{id}")
    public Map<String, Object> likeKnowledge(@PathVariable Long id, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        Knowledge knowledge = knowledgeRepository.findById(id).orElse(null);
        if (knowledge == null) {
            result.put("success", false);
            result.put("message", "记录不存在");
            return result;
        }

        // 检查是否已点赞
        Optional<CommentLike> existingLike = likeRepository.findByUserIdAndTargetTypeAndTargetId(userId, "knowledge", id);

        if (existingLike.isPresent()) {
            likeRepository.delete(existingLike.get());
            knowledge.setLikeCount(knowledge.getLikeCount() - 1);
            knowledgeRepository.save(knowledge);
            result.put("isLiked", false);
        } else {
            CommentLike like = new CommentLike();
            like.setUserId(userId);
            like.setTargetType("knowledge");
            like.setTargetId(id);
            like.setCreateTime(LocalDateTime.now());
            likeRepository.save(like);
            knowledge.setLikeCount(knowledge.getLikeCount() + 1);
            knowledgeRepository.save(knowledge);
            result.put("isLiked", true);
        }

        result.put("success", true);
        result.put("likeCount", knowledge.getLikeCount());
        return result;
    }
}