package com.project.kalz.Controller;

import com.project.kalz.Service.CalculationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CalculationController {

    @Autowired
    private CalculationService calculationService;

    @PostMapping("/read-bills")
    public String calculateBills() {
        calculationService.calculateAndSaveBills();
        return "Bills calculated and saved successfully.";
    }
}
