package net.yassine.ebankservice;

import net.yassine.ebankservice.entities.BankAccount;
import net.yassine.ebankservice.service.EbankService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.cloud.openfeign.EnableFeignClients;

@EnableFeignClients
@SpringBootApplication
public class EbankServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(EbankServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner init(EbankService ebankService) {
        return args -> {
            for (long customerId = 1; customerId <= 10; customerId++) {
                for (int j = 1; j <= 10; j++) {
                    BankAccount account = BankAccount.builder()
                            .type(Math.random() > 0.5
                                    ? "CURRENT-ACCOUNT"
                                    : "SAVING-ACCOUNT")
                            .balance(1000 + Math.random() * 6000)
                            .customerId(customerId)
                            .build();

                    ebankService.save(account);
                }
            }
        };
    }
}