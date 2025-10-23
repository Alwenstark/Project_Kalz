package com.project.kalz.Service;

import com.project.kalz.Model.*;
import com.project.kalz.Repository.CalculationRepository;
import com.project.kalz.Repository.TruckListRepository;
import com.project.kalz.Repository.TempRepository;
import com.project.kalz.Repository.RateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class CalculationService {

    @Autowired
    private CalculationRepository calculationRepository;

    @Autowired
    private TruckListRepository truckListRepository;

    @Autowired
    private TempRepository tempRepository;

    @Autowired
    private RateRepository rateRepository;

    public void calculateAndSaveBills() {

        List<Temp> temps = tempRepository.findAll();

        Rate rate = rateRepository.findById(1)
                .orElseThrow(() -> new RuntimeException("Rate with id 1 not found"));

        for (Temp temp : temps) {

            Optional<TruckList> truckOpt = truckListRepository.findByVehicleNo(temp.getVehicleNo());
            String transportName = truckOpt.map(TruckList::getTransportName).orElse("Unknown Transport");

            double sundayTrips = temp.getLst_trips() - temp.getIncentive_trips();
            double sundayTons = temp.getLst_ton() - temp.getIncentive_ton();

            double weekdayAmount = temp.getLst_trips() * rate.getWeekdayRate();
            double sundayAmount = sundayTrips * rate.getSundayRate();
            double totalAmount = weekdayAmount + sundayAmount;

            Calculation bill = new Calculation();
            bill.setBillDate(LocalDate.now());
            bill.setTransportName(transportName);
            bill.setVehicleNo(temp.getVehicleNo());
            bill.setWeekday_trip(temp.getLst_trips());
            bill.setWeekday_amount(BigDecimal.valueOf(weekdayAmount));
            bill.setSunday_amount(BigDecimal.valueOf(sundayAmount));
            bill.setSunday_trip(sundayTrips);
            bill.setTotal_trips(temp.getLst_trips() + sundayTrips);
            bill.setWeekday_ton(temp.getLst_ton());
            bill.setSunday_ton(BigDecimal.valueOf(sundayTons));
            bill.setTotal_ton(BigDecimal.valueOf(temp.getLst_ton() + sundayTons));

            bill.setTotal_amount(BigDecimal.valueOf(totalAmount));
            bill.setBalance_amount(BigDecimal.ZERO);
            bill.setDiesel_amount(BigDecimal.ZERO);

            bill.setMode_of_pay(Status.UNDONE.name());
            calculationRepository.save(bill);
        }
    }
}
