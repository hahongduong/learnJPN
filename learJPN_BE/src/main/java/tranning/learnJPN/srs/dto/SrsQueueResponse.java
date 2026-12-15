package tranning.learnJPN.srs.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SrsQueueResponse {

    private List<SrsQueueItem> items;
    private SrsSummaryResponse summary;
}
