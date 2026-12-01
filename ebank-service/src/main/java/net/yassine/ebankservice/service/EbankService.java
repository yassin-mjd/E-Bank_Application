package net.yassine.ebankservice.service;

import net.yassine.ebankservice.entities.BankAccount;
import net.yassine.ebankservice.feign.CustomerRestClient;
import net.yassine.ebankservice.model.Customer;
import net.yassine.ebankservice.repository.BankAccountRepository;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class EbankService {
    private final BankAccountRepository accountRepository;
    private final CustomerRestClient customerRestClient;

    public EbankService(BankAccountRepository accountRepository, CustomerRestClient customerRestClient) {
        this.accountRepository = accountRepository;
        this.customerRestClient = customerRestClient;
    }
    @McpTool(description = "getacc")
    public List<BankAccount> getAllBankAccounts() {

        return accountRepository.findAll();
    }
    @McpTool(description = "Get a bank account id")
    public BankAccount getBankAccount(@McpToolParam(description = "the banckacc id") String id) {
        BankAccount bankAccount=accountRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found: " + id));
        bankAccount.setCustomer(
                customerRestClient.getCustomerById(bankAccount.getCustomerId()));
        return bankAccount;
    }
    @McpTool(description = "save a new bankacc")
    public BankAccount save(@McpToolParam(description = "the bank acc to save(balance,type,customerId)") BankAccount bankAccount) {
        try {
            Customer customer = customerRestClient.getCustomerById(bankAccount.getCustomerId());
            bankAccount.setId(UUID.randomUUID().toString());
            bankAccount.setCreatedat(new Date());
            return accountRepository.save(bankAccount);
        }catch(Exception e){
            throw new RuntimeException(e.getMessage());
        }

    }
}
