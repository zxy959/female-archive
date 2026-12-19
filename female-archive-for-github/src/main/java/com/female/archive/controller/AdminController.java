package com.female.archive.controller;

import com.female.archive.entity.Knowledge;
import com.female.archive.repository.KnowledgeRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final KnowledgeRepository knowledgeRepository;

    public AdminController(KnowledgeRepository knowledgeRepository) {
        this.knowledgeRepository = knowledgeRepository;
    }

    // 获取待审核的补充知识
    @GetMapping("/pending-knowledge")
    public List<Knowledge> getPendingKnowledge() {
        return knowledgeRepository.findByStatusOrderByCreateTimeDesc("pending");
    }

    // 审核补充知识
    @PostMapping("/review-knowledge")
    public Map<String, Object> reviewKnowledge(@RequestBody ReviewRequest request) {
        Knowledge knowledge = knowledgeRepository.findById(request.getId()).orElse(null);
        if (knowledge == null) {
            return errorResult("记录不存在");
        }
        knowledge.setStatus(request.getStatus());
        knowledgeRepository.save(knowledge);
        return successResult();
    }

    private Map<String, Object> successResult() {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        return result;
    }

    private Map<String, Object> errorResult(String message) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", false);
        result.put("message", message);
        return result;
    }

    public static class ReviewRequest {
        private Long id;
        private String status;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    // 管理员删除补充知识
    @DeleteMapping("/delete-knowledge/{id}")
    public Map<String, Object> deleteKnowledge(@PathVariable Long id) {
        knowledgeRepository.deleteById(id);
        return successResult();
    }
}