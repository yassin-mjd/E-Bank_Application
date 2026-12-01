package net.yassine.customerservice.service;

import net.yassine.customerservice.entities.Customer;
import net.yassine.customerservice.repository.CustomerRepository;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {
    private CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {

        this.customerRepository = customerRepository;
    }
    @McpTool(description = "Get All customers")
    public List<Customer> getAllCustomers(){
        return customerRepository.findAll();
    }
    @McpTool(description = "Get All customers by id")
    public Customer findCustomerById(@McpToolParam(description="The customer id") Long Id){
        return customerRepository.findById(Id)
                .orElseThrow(()->new RuntimeException("Customer not found"));
    }
    @McpTool(description ="save a new customer")
    public Customer saveCustomer(@McpToolParam(description="The customer to save(name,email)") Customer customer){
        return customerRepository.save(customer);
    }
}
