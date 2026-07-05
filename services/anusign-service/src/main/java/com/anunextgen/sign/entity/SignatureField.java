package com.anunextgen.sign.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sign_signature_fields")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignatureField {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long documentId;
    private Integer pageNumber;
    private Double x;
    private Double y;
    private Double width;
    private Double height;
    
    private String fieldType; // SIGNATURE, DATE, TEXT, INITIALS
    private String assignedSignerEmail;
}
