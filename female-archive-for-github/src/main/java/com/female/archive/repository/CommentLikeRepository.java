package com.female.archive.repository;

import com.female.archive.entity.CommentLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface CommentLikeRepository extends JpaRepository<CommentLike, Long> {

    // 查找用户对某个内容的点赞记录
    Optional<CommentLike> findByUserIdAndTargetTypeAndTargetId(Long userId, String targetType, Long targetId);

    // 删除某个内容的所有点赞记录（用于删除评论时清理）
    @Modifying
    @Transactional
    void deleteByTargetTypeAndTargetId(String targetType, Long targetId);
}