package com.jeeps.backend.service;

import com.jeeps.backend.model.RouteDirection;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ReviewStatusTest {

    private static RouteDirection direction(String direction, String status) {
        RouteDirection d = new RouteDirection();
        ReflectionTestUtils.setField(d, "direction", direction);
        ReflectionTestUtils.setField(d, "reviewStatus", status);
        return d;
    }

    @Test
    void oneDirectionNeedsReviewUnlessItIsALoop() {
        assertThat(ReviewStatus.ofVariant(List.of(direction("outbound", "imported")))).isEqualTo("needs_review");
        assertThat(ReviewStatus.ofVariant(List.of(direction("loop", "imported")))).isEqualTo("imported");
    }

    @Test
    void theWeakestDirectionDecides() {
        assertThat(ReviewStatus.ofVariant(List.of(direction("outbound", "imported"), direction("inbound", "needs_review")))).isEqualTo("needs_review");
        assertThat(ReviewStatus.ofVariant(List.of(direction("outbound", "imported"), direction("inbound", "verified")))).isEqualTo("imported");
        assertThat(ReviewStatus.ofVariant(List.of(direction("outbound", "verified"), direction("inbound", "verified")))).isEqualTo("verified");
    }
}
