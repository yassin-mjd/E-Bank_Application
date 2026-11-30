package net.yassine.customerservice;

import net.yassine.customerservice.entities.Customer;
import net.yassine.customerservice.service.CustomerService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

@SpringBootApplication
public class CustomerServiceApplication {

    public static void main(String[] args) {

        SpringApplication.run(CustomerServiceApplication.class, args);
    }
    @Bean
    CommandLineRunner commandLineRunner(CustomerService customerService) {
        return args -> {
          // EbankService seeds accounts for customer IDs 1 through 10.
          List<String>  names= List.of(
                  "moahmed", "imane", "yassine", "customer4", "customer5",
                  "customer6", "customer7", "customer8", "customer9", "customer10");
          names.forEach(name->{
              customerService.saveCustomer(Customer.builder()
                              .name(name).email(name+"@gmail.com")
                      .build());
          });
        };
    }

}

