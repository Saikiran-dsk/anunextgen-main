package com.anunextgen.sign.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sign_signers")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Signer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long documentId;
    private String name;
    private String email;
    
    @Enumerated(EnumType.STRING)
    private SignerStatus status;

    public enum SignerStatus {
        PENDING, VIEWED, SIGNED, DECLINED
    }
}
