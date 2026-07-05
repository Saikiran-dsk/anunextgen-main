package com.anunextgen.board.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WhiteboardRequestDTO {
    private String name;
    private String dataJson;
}
