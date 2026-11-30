package net.yassine.customerservice.service;

import net.yassine.customerservice.entities.Customer;
import net.yassine.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {
    private CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }
    public List<Customer> getAllCustomers(){
        return customerRepository.findAll();
    }
    public Customer findCustomerById(Long Id){
        return customerRepository.findById(Id)
                .orElseThrow(()->new RuntimeException("Customer not found"));
    }
    public Customer saveCustomer(Customer customer){
        return customerRepository.save(customer);
    }
}
