package com.project.kalz;

import com.project.kalz.Service.ReadFileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class KalzApplication implements CommandLineRunner {

    @Autowired
    private ReadFileService readFileService;

    public static void main(String[] args) {
        SpringApplication.run(KalzApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
//        String filePath = "LST Billing tonnage Report 4WK FEB-2025-SLT.xls";
//        helper.extractAndSaveTruckData(filePath);
    }
}
