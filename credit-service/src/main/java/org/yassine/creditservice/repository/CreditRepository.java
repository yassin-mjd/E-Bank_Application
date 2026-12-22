package org.yassine.creditservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.yassine.creditservice.entities.Credit;

import java.util.List;

public interface CreditRepository extends JpaRepository<Credit, Long> {
    List<Credit> findByCustomerId(Long customerId);
}
