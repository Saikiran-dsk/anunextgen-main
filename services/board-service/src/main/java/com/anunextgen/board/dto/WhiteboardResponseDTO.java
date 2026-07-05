package com.anunextgen.board.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WhiteboardResponseDTO {
    private String id;
    private String name;
    private String dataJson;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
