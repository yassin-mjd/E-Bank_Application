package net.yassine.ebankservice.entities;
import java.util.Date;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Transient;
import lombok.*;
import net.yassine.ebankservice.model.Customer;

@Entity
@Getter
@Setter @NoArgsConstructor @AllArgsConstructor @Builder

public class BankAccount {
    @Id
    private String id ;
    private double balance;
    private Date createdat;
    private String type;
    private long customerId;
    @Transient
    private Customer customer;
}
