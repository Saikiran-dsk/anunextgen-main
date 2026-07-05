package com.anunextgen.calendar.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "calendars")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Calendar {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private String name;
}
