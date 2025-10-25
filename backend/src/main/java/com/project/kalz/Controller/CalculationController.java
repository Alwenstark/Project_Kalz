package com.project.kalz.Controller;

import com.project.kalz.Model.Bills;
import com.project.kalz.Model.Calculation;
import com.project.kalz.Service.CalculationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class CalculationController {

    @Autowired
    private CalculationService calculationService;

    @GetMapping("/get/draft-bills")
    public List<Calculation> getDraftBills(){
        return calculationService.getAllBills();
    }

}
