package com.project.kalz.Repository;

import com.project.kalz.Model.Temp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TempRepository extends JpaRepository<Temp, Long> {
    Optional<Temp> findTopByOrderByIdDesc();
}
