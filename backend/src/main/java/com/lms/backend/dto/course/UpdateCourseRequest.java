package com.lms.backend.dto.course;

import com.lms.backend.enums.CourseLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCourseRequest {
    private String title;
    private String subtitle;
    private String description;
    private UUID categoryId;
    private BigDecimal price;
    private CourseLevel level;
    private String thumbnailUrl;
    private String promoVideoUrl;
}
