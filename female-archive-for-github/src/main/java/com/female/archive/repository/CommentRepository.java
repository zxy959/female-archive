package com.female.archive.repository;

import com.female.archive.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    // 查询某个人物已通过的评论（按时间倒序）
    List<Comment> findByPersonIdAndStatusOrderByCreateTimeDesc(Long personId, String status);
}