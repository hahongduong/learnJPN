package tranning.learnJPN.srs.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SrsSummaryResponse {

    // Thẻ cần ôn ngay hôm nay (gồm thẻ đang học theo phút)
    private long dueCount;

    // Thẻ mới còn được học hôm nay (đã trừ giới hạn thẻ mới/ngày)
    private long newCount;

    // Tổng thẻ mới chưa học trong các bộ thẻ của bạn
    private long newAvailable;

    private long reviewedToday;

    private long totalTracked;

    // Lần đến hạn kế tiếp (null nếu chưa có thẻ nào)
    private LocalDateTime nextDueAt;
}
