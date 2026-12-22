package org.yassine.creditservice.service;

import org.springframework.http.HttpStatus;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.yassine.creditservice.entities.Credit;
import org.yassine.creditservice.entities.CreditStatus;
import org.yassine.creditservice.feign.CustomerRestClient;
import org.yassine.creditservice.model.Customer;
import org.yassine.creditservice.repository.CreditRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CreditService {
    private final CreditRepository creditRepository;
    private final CustomerRestClient customerRestClient;

    public CreditService(CreditRepository creditRepository, CustomerRestClient customerRestClient) {
        this.creditRepository = creditRepository;
        this.customerRestClient = customerRestClient;
    }

    @McpTool(description = "Get all credit applications")
    public List<Credit> getAllCredits() {
        return creditRepository.findAll().stream()
                .map(this::addCustomerDetails)
                .toList();
    }

    @McpTool(description = "Get credit applications for a customer")
    public List<Credit> getCreditsByCustomerId(
            @McpToolParam(description = "The customer id") Long customerId) {
        Customer customer = customerRestClient.getCustomerById(customerId);
        return creditRepository.findByCustomerId(customerId).stream()
                .peek(credit -> credit.setCustomer(customer))
                .toList();
    }

    @McpTool(description = "Get a credit application by id")
    public Credit getCreditById(@McpToolParam(description = "The credit id") Long id) {
        Credit credit = creditRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Credit not found: " + id));
        return addCustomerDetails(credit);
    }

    @McpTool(description = "Create a credit application. New applications start with PENDING status.")
    public Credit createCredit(
            @McpToolParam(description = "Credit details: customerId, amount, interestRate, durationMonths") Credit credit) {
        credit.setCustomer(customerRestClient.getCustomerById(credit.getCustomerId()));
        credit.setId(null);
        credit.setCreatedAt(LocalDateTime.now());
        credit.setStatus(CreditStatus.PENDING);
        return creditRepository.save(credit);
    }

    @McpTool(description = "Update a credit application")
    public Credit updateCredit(
            @McpToolParam(description = "The credit id") Long id,
            @McpToolParam(description = "Updated credit details") Credit updatedCredit) {
        Credit credit = getCreditById(id);
        credit.setCustomerId(updatedCredit.getCustomerId());
        credit.setCustomer(customerRestClient.getCustomerById(updatedCredit.getCustomerId()));
        credit.setAmount(updatedCredit.getAmount());
        credit.setInterestRate(updatedCredit.getInterestRate());
        credit.setDurationMonths(updatedCredit.getDurationMonths());
        if (updatedCredit.getStatus() != null) {
            credit.setStatus(updatedCredit.getStatus());
        }
        return creditRepository.save(credit);
    }

    private Credit addCustomerDetails(Credit credit) {
        credit.setCustomer(customerRestClient.getCustomerById(credit.getCustomerId()));
        return credit;
    }

    @McpTool(description = "Delete a credit application")
    public String deleteCredit(@McpToolParam(description = "The credit id") Long id) {
        Credit credit = getCreditById(id);
        creditRepository.delete(credit);
        return "Credit deleted";
    }
}
