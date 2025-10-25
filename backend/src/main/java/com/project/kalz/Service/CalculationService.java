package com.project.kalz.Service;

import com.project.kalz.Model.*;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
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

    @Autowired
    private BillsService billsService;

    public void calculateAndSaveBills() {

        List<Temp> temps = tempRepository.findAll();

        Rate rate = rateRepository.findById(1)
                .orElseThrow(() -> new RuntimeException("Rate with id 1 not found"));

        for (Temp temp : temps) {

            Optional<TruckList> truckOpt = truckListRepository.findByVehicleNo(temp.getVehicleNo());
            String transportName = truckOpt.map(TruckList::getTransportName).orElse("Unknown Transport");

            Optional<Calculation> existingBill = calculationRepository.findByVehicleNoAndBillDateAndWeek(
                    temp.getVehicleNo(), temp.getDate(), temp.getWeek()
            );

            if (existingBill.isPresent()) {
                System.out.println("Skipping duplicate for " + temp.getVehicleNo() + " (" + temp.getWeek() + ")");
                continue;
            }

            double sundayTrips = temp.getLst_trips() - temp.getIncentive_trips();
            double sundayTons = temp.getLst_ton() - temp.getIncentive_ton();

            double weekdayAmount = temp.getLst_trips() * rate.getWeekdayRate();
            double sundayAmount = sundayTrips * rate.getSundayRate();
            double totalAmount = weekdayAmount + sundayAmount;

            Calculation bill = new Calculation();
            bill.setBillDate(temp.getDate());
            bill.setWeek(temp.getWeek());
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

            bill.setTripType(temp.getTripType());
            bill.setStatus(Status.UNDONE);
            calculationRepository.save(bill);
        }
        billsService.generateFinalBills();
    }

    public List<Calculation> getAllBills() {
        return calculationRepository.findAll();
    }
}
