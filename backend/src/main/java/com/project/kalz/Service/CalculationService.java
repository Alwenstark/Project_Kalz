package com.project.kalz.Service;

import com.project.kalz.Model.*;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Model.Enum.TripType;
import com.project.kalz.Model.Enum.Week;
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
    private ManualBillRepository manualBillRepository;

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

            Optional<Calculation> existingBill = calculationRepository.findByVehicleNoAndBillDateAndWeekAndTripType(
                    temp.getVehicleNo(), temp.getDate(), temp.getWeek(), temp.getTripType()
            );

            if (existingBill.isPresent()) {
                System.out.println("Skipping duplicate for " + temp.getVehicleNo() + " (" + temp.getWeek() + ")");
                continue;
            }
            double sundayTrips=0;
            double totalAmount=0;
            double sundayTons=0;
            double weekdayAmount=0;
            double sundayAmount=0;

            if(temp.getTripType()==TripType.ROUND) {
                sundayTrips = temp.getLst_trips() - temp.getIncentive_trips();
                sundayTons = temp.getLst_ton() - temp.getIncentive_ton();

                weekdayAmount = temp.getIncentive_ton() * rate.getWeekdayRate();
                sundayAmount = sundayTons * rate.getSundayRate();
                totalAmount = weekdayAmount + sundayAmount;
            }
            else {
                sundayTrips = temp.getLst_trips() - temp.getIncentive_trips();
                sundayTons = temp.getLst_ton() - temp.getIncentive_ton();

                weekdayAmount = temp.getIncentive_ton() * rate.getWeekdayRate1();
                sundayAmount = sundayTons * rate.getSundayRate1();
                totalAmount = weekdayAmount + sundayAmount;

            }

            Calculation bill = new Calculation();
            bill.setBillDate(temp.getDate());
            bill.setWeek(temp.getWeek());
            bill.setTransportName(transportName);
            bill.setVehicleNo(temp.getVehicleNo());
            bill.setWeekday_trip(temp.getIncentive_trips());
            bill.setWeekday_amount(BigDecimal.valueOf(weekdayAmount));
            bill.setSunday_amount(BigDecimal.valueOf(sundayAmount));
            bill.setSunday_trip(sundayTrips);
            bill.setTotal_trips(temp.getIncentive_trips() + sundayTrips);
            bill.setWeekday_ton(temp.getIncentive_ton());
            bill.setSunday_ton(sundayTons);
            bill.setTotal_ton(temp.getIncentive_ton() + sundayTons);

            bill.setTotal_amount(BigDecimal.valueOf(totalAmount));

            bill.setTripType(temp.getTripType());
            bill.setStatus(Status.UNDONE);
            calculationRepository.save(bill);
        }
        billsService.generateFinalBills();
    }


    public void Manual(
            String vehicleNo,
            String billDate,
            Week week,
            TripType tripType,
            double weekdayTrips,
            double sundayTrips,
            double weekdayTon,
            double sundayTon
    ) {

        Rate rate = rateRepository.findById(1)
                .orElseThrow(() -> new RuntimeException("Rate with id 1 not found"));

        Optional<TruckList> truckOpt = truckListRepository.findByVehicleNo(vehicleNo);
        String transportName = truckOpt.map(TruckList::getTransportName).orElse("Unknown Transport");

        List<Manual> existingBill =
                manualBillRepository.findByVehicleNoAndBillDateAndWeek(vehicleNo, billDate, week);

        if (!existingBill.isEmpty()) {
            System.out.println("Skipping duplicate for " + vehicleNo + " (" + week + ")");
            return;
        }

        double weekdayAmount =0;
        double sundayAmount =0;

        if(tripType==TripType.ROUND) {
            weekdayAmount = weekdayTon * rate.getWeekdayRate();
            sundayAmount = sundayTon * rate.getSundayRate();
        }else{
            weekdayAmount = weekdayTon * rate.getWeekdayRate1();
            sundayAmount = sundayTon * rate.getSundayRate1();
        }
        double totalTrips = weekdayTrips + sundayTrips;
        double totalTons = weekdayTon + sundayTon;
        double totalAmount = weekdayAmount + sundayAmount;

        Manual bill = new Manual();

        bill.setVehicleNo(vehicleNo);
        bill.setBillDate(billDate);
        bill.setWeek(week);
        bill.setTransportName(transportName);

        bill.setWeekdayTrip(weekdayTrips);
        bill.setSundayTrip(sundayTrips);
        bill.setTotalTrips(totalTrips);

        bill.setWeekdayTon(weekdayTon);
        bill.setSundayTon(sundayTon);
        bill.setTotalTon(totalTons);

        bill.setWeekdayAmount(BigDecimal.valueOf(weekdayAmount));
        bill.setSundayAmount(BigDecimal.valueOf(sundayAmount));
        bill.setTotalAmount(BigDecimal.valueOf(totalAmount));

        bill.setTripType(tripType);
        bill.setStatus(Status.UNDONE);

        manualBillRepository.save(bill);

        System.out.println("Bill Saved Successfully for: " + vehicleNo);
    }

    public List<Calculation> getAllBills() {
        return calculationRepository.findAll();
    }

    public List<Manual> getManualBills(String vehicleNo, String billDate) {
        return manualBillRepository.findByVehicleNoAndBillDate(vehicleNo, billDate);
    }

}
