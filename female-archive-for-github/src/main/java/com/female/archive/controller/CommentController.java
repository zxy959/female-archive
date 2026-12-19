package com.female.archive.controller;

import com.female.archive.entity.Comment;
import com.female.archive.repository.CommentRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CommentController {

    private final CommentRepository commentRepository;

    public CommentController(CommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    // 获取某个人物的评论（只返回已通过的）
    @GetMapping("/comments")
    public List<Comment> getComments(@RequestParam Long personId) {
        return commentRepository.findByPersonIdAndStatusOrderByCreateTimeDesc(personId, "approved");
    }

    // 提交评论（状态为 pending，等待审核）
    @PostMapping("/comment")
    public Map<String, Object> addComment(@RequestBody Comment comment) {
        comment.setStatus("pending");
        comment.setCreateTime(LocalDateTime.now());
        if (comment.getNickname() == null || comment.getNickname().trim().isEmpty()) {
            comment.setNickname("匿名");
        }
        commentRepository.save(comment);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "评论已提交，审核通过后会显示");
        return result;
    }
}