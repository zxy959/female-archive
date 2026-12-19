package com.female.archive.repository;

import com.female.archive.entity.Knowledge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KnowledgeRepository extends JpaRepository<Knowledge, Long> {

    // 获取某个人物的补充知识（按状态过滤，按时间倒序）
    List<Knowledge> findByPersonIdAndStatusOrderByCreateTimeDesc(Long personId, String status);

    // 获取待审核的补充知识（按状态过滤，按时间倒序）
    List<Knowledge> findByStatusOrderByCreateTimeDesc(String status);

    // 获取当前用户提交的补充知识（按时间倒序）
    List<Knowledge> findByUserIdOrderByCreateTimeDesc(Long userId);

    // 获取某个人物的所有补充知识（不限状态，按时间倒序）
    List<Knowledge> findByPersonIdOrderByCreateTimeDesc(Long personId);

    // 获取所有补充知识（按点赞数排序）
    List<Knowledge> findAllByOrderByLikeCountDesc();

    List<Knowledge> findByPersonIdAndStatusOrderByLikeCountDescCreateTimeDesc(Long personId, String status);


}