package com.anunextgen.board.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WhiteboardSummaryDTO {
    private String id;
    private String name;
    private LocalDateTime updatedAt;
}
