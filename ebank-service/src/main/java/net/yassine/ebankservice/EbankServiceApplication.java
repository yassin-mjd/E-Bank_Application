package net.yassine.ebankservice;

import net.yassine.ebankservice.entities.BankAccount;
import net.yassine.ebankservice.repository.BankAccountRepository;
import net.yassine.ebankservice.service.EbankService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class EbankServiceApplication {

    public static void main(String[] args) {SpringApplication.run(EbankServiceApplication.class, args);
    }
    @Bean
    public CommandLineRunner init(EbankService ebankService) {
        return args -> {
            for (int i = 1; i <= 10; i++) {
                for (int j = 1; j <= 10; j++) {
                    ebankService.save(BankAccount.builder()
                            .type(Math.random() > 0.5 ? "CURRENT-ACCOIUNT" : "sAVING-ACCOUNT")
                            .balance(1000 + Math.random() * 6000)
                            .customerId(i)
                            .build());

                }

            }
        };
    }
}
