package org.yassine.creditservice.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Transient;
import lombok.*;
import org.yassine.creditservice.model.Customer;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@AllArgsConstructor@NoArgsConstructor@Getter@Setter@Builder
public class Credit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long customerId;
    private BigDecimal amount;
    private BigDecimal interestRate;
    private Integer durationMonths;
    private LocalDateTime createdAt;
    @Enumerated(EnumType.STRING)
    private CreditStatus status;
    @Transient
    private Customer customer;

}
