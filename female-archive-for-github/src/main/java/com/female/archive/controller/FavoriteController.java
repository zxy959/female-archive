package com.female.archive.controller;

import com.female.archive.entity.UserFavorite;
import com.female.archive.repository.UserFavoriteRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorite")
public class FavoriteController {

    private final UserFavoriteRepository favoriteRepository;

    public FavoriteController(UserFavoriteRepository favoriteRepository) {
        this.favoriteRepository = favoriteRepository;
    }

    // 添加收藏
    @PostMapping("/add")
    public Map<String, Object> addFavorite(@RequestBody FavoriteRequest request, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        // 检查是否已收藏
        if (favoriteRepository.findByUserIdAndTargetTypeAndTargetId(userId, request.getTargetType(), request.getTargetId()).isPresent()) {
            result.put("success", false);
            result.put("message", "已经收藏过了");
            return result;
        }

        UserFavorite favorite = new UserFavorite();
        favorite.setUserId(userId);
        favorite.setTargetType(request.getTargetType());
        favorite.setTargetId(request.getTargetId());
        favorite.setCreateTime(LocalDateTime.now());
        favoriteRepository.save(favorite);

        result.put("success", true);
        result.put("message", "收藏成功");
        return result;
    }

    // 取消收藏
    @PostMapping("/remove")
    @Transactional
    public Map<String, Object> removeFavorite(@RequestBody FavoriteRequest request, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        favoriteRepository.deleteByUserIdAndTargetTypeAndTargetId(userId, request.getTargetType(), request.getTargetId());

        result.put("success", true);
        result.put("message", "取消收藏成功");
        return result;
    }

    // 获取用户的收藏列表
    @GetMapping("/list")
    public Map<String, Object> getFavorites(HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("success", false);
            result.put("message", "请先登录");
            return result;
        }

        List<UserFavorite> favorites = favoriteRepository.findByUserId(userId);
        result.put("success", true);
        result.put("data", favorites);
        return result;
    }

    // 检查是否已收藏
    @GetMapping("/check")
    public Map<String, Object> checkFavorite(@RequestParam String targetType, @RequestParam Long targetId, HttpSession session) {
        Map<String, Object> result = new HashMap<>();

        Long userId = (Long) session.getAttribute("userId");
        if (userId == null) {
            result.put("favorited", false);
            return result;
        }

        boolean exist = favoriteRepository.findByUserIdAndTargetTypeAndTargetId(userId, targetType, targetId).isPresent();
        result.put("favorited", exist);
        return result;
    }

    public static class FavoriteRequest {
        private String targetType;
        private Long targetId;

        public String getTargetType() { return targetType; }
        public void setTargetType(String targetType) { this.targetType = targetType; }
        public Long getTargetId() { return targetId; }
        public void setTargetId(Long targetId) { this.targetId = targetId; }
    }
}