package com.project.kalz.Repository;

import com.project.kalz.Model.TransportList;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TransportRepository extends JpaRepository<TransportList,Long> {
}
