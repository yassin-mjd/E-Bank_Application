package net.yassine.ebankservice.service;

import net.yassine.ebankservice.entities.BankAccount;
import net.yassine.ebankservice.repository.BankAccountRepository;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class EbankService {
    private BankAccountRepository accountRepository;

    public EbankService(BankAccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }
    public List<BankAccount> getAllBankAccounts() {
        return accountRepository.findAll();
    }
    public BankAccount getBankAccount(String id) {
        return accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bank account not found"));
    }
    public BankAccount save(BankAccount bankAccount) {
        bankAccount.setId(UUID.randomUUID().toString());
        bankAccount.setCreatedat(new Date());
        return accountRepository.save(bankAccount);}
}
