package org.yassine.creditservice;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.yassine.creditservice.entities.Credit;
import org.yassine.creditservice.entities.CreditStatus;
import org.yassine.creditservice.feign.CustomerRestClient;
import org.yassine.creditservice.model.Customer;
import org.yassine.creditservice.repository.CreditRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@EnableFeignClients
@SpringBootApplication
public class CreditServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CreditServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner start(CreditRepository creditRepository, CustomerRestClient customerRestClient) {
        return args -> {
            if (creditRepository.count() > 0) {
                return;
            }

            List<Customer> customers = customerRestClient.getAllCustomers();
            List<Credit> sampleCredits = customers.stream()
                    .limit(3)
                    .map(customer -> Credit.builder()
                            .customerId(customer.getId())
                            .amount(new BigDecimal("50000"))
                            .interestRate(new BigDecimal("4.5"))
                            .durationMonths(24)
                            .createdAt(LocalDateTime.now())
                            .status(CreditStatus.PENDING)
                            .build())
                    .toList();
            creditRepository.saveAll(sampleCredits);
            creditRepository.findAll().forEach(c ->
                    System.out.println(c.getId() + " - " + c.getAmount()));
        };
    }
}
