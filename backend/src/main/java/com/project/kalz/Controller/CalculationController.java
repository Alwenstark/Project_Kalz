package com.project.kalz.Controller;

import com.project.kalz.Model.Calculation;
import com.project.kalz.Model.Enum.Week;
import com.project.kalz.Model.Manual;
import com.project.kalz.Service.CalculationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
public class CalculationController {

    @Autowired
    private CalculationService calculationService;

    @GetMapping("/get/draft_bills")
    public List<Calculation> getDraftBills(){
        return calculationService.getAllBills();
    }

    @PostMapping("/manual/calculate")
    public String calculateManualBill(@RequestBody Manual request) {
        calculationService.Manual(
                request.getVehicleNo(),
                request.getBillDate(),
                request.getWeek(),
                request.getTripType(),
                request.getWeekdayTrip(),
                request.getSundayTrip(),
                request.getWeekdayTon(),
                request.getSundayTon()
        );
        return "Bill calculated & saved successfully.";
    }

    @PostMapping("/get/manual-bills")
    public List<Manual> getManualBills(@RequestBody Manual request) {
        return calculationService.getManualBills(
                request.getVehicleNo(),
                request.getBillDate()
        );
    }


}
