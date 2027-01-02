package com.jeeps.backend.repository;

import com.jeeps.backend.model.Stop;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StopRepository extends JpaRepository<Stop, Long> {
}
