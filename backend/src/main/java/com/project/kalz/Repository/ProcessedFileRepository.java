package com.project.kalz.Repository;

import com.project.kalz.Model.ProcessedFile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProcessedFileRepository extends JpaRepository<ProcessedFile,Long> {

    Optional<ProcessedFile> findByFileName(String fileName);
    boolean existsByFileName(String fileName);
}
