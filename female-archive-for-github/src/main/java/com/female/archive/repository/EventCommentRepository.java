package com.female.archive.repository;

import com.female.archive.entity.EventComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EventCommentRepository extends JpaRepository<EventComment, Long> {

    // 获取一级评论（parent_id IS NULL）
    List<EventComment> findByEventIdAndParentIdIsNullAndStatusOrderByCreateTimeDesc(Long eventId, String status);

    // 获取某条评论的回复
    List<EventComment> findByParentIdOrderByCreateTimeAsc(Long parentId);

    // 获取用户的所有评论
    List<EventComment> findByUserIdOrderByCreateTimeDesc(Long userId);

    // 获取待审核的一级评论
    List<EventComment> findByParentIdIsNullAndStatusOrderByCreateTimeDesc(String status);

    // 获取所有二级回复
    List<EventComment> findByParentIdIsNotNullOrderByCreateTimeDesc();

    // 按点赞数倒序排序
    List<EventComment> findByEventIdAndParentIdIsNullAndStatusOrderByLikeCountDescCreateTimeDesc(Long eventId, String status);
}