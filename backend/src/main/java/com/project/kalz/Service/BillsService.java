package com.project.kalz.Service;

import com.project.kalz.Model.Bills;
import com.project.kalz.Model.Calculation;
import com.project.kalz.Model.Enum.PaymentMode;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Model.WeekBills;
import com.project.kalz.Repository.BillsRepository;
import com.project.kalz.Repository.CalculationRepository;
import com.project.kalz.Repository.WeekBillsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BillsService {

    @Autowired
    private CalculationRepository calculationRepository;

    @Autowired
    private BillsRepository billsRepository;

    @Autowired
    private WeekBillsRepository weekBillsRepository;

    public void generateFinalBills() {
        List<Calculation> allCalculations = calculationRepository.findAll();

        // Group calculations by vehicle number
        Map<String, List<Calculation>> vehicleMap = allCalculations.stream()
                .collect(Collectors.groupingBy(Calculation::getVehicleNo));

        List<Bills> finalBills = new ArrayList<>();

        for (Map.Entry<String, List<Calculation>> entry : vehicleMap.entrySet()) {
            String vehicleNo = entry.getKey();
            List<Calculation> calculations = entry.getValue();

            // Separate into two groups: Week 1+2 and Week 3+4
            List<Calculation> group1 = new ArrayList<>();
            List<Calculation> group2 = new ArrayList<>();

            for (Calculation calc : calculations) {
                int weekNum = Integer.parseInt(calc.getWeek().name().replace("WEEK", ""));
                if (weekNum == 1 || weekNum == 2) group1.add(calc);
                else if (weekNum == 3 || weekNum == 4) group2.add(calc);
            }

            // Merge and save or update bills
            mergeAndSaveBill(vehicleNo, group1);
            mergeAndSaveBill(vehicleNo, group2);
        }

        System.out.println("✅ Bills for 4 weeks merged/updated successfully!");
    }

    private void mergeAndSaveBill(String vehicleNo, List<Calculation> group) {
        if (group.isEmpty()) return;

        BigDecimal totalAmount = BigDecimal.ZERO;
        BigDecimal totalWeekdayAmount = BigDecimal.ZERO;
        BigDecimal totalSundayAmount = BigDecimal.ZERO;
        BigDecimal totalTons = BigDecimal.ZERO;
        double totalWeekdayTons = 0;
        BigDecimal totalSundayTons = BigDecimal.ZERO;
        double totalTrips = 0;

        String firstDate = null;
        String lastDate = null;
        String transportName = group.get(0).getTransportName();
        var tripType = group.get(0).getTripType();

        for (Calculation calc : group) {
            totalAmount = totalAmount.add(calc.getTotal_amount());
            totalWeekdayAmount = totalWeekdayAmount.add(calc.getWeekday_amount());
            totalSundayAmount = totalSundayAmount.add(calc.getSunday_amount());
            totalTons = totalTons.add(calc.getTotal_ton());
            totalWeekdayTons += calc.getWeekday_ton();
            totalSundayTons = totalSundayTons.add(calc.getSunday_ton());
            totalTrips += calc.getTotal_trips();

            String[] parts = calc.getBillDate().split(" to ");
            if (parts.length == 2) {
                if (firstDate == null || parts[0].compareTo(firstDate) < 0) firstDate = parts[0];
                if (lastDate == null || parts[1].compareTo(lastDate) > 0) lastDate = parts[1];
            }
        }

        String mergedDate = firstDate + " to " + lastDate;

        // Check if a bill already exists for this vehicle + date range
        Optional<Bills> existingBillOpt = billsRepository.findByVehicleNoAndBillDate(vehicleNo, mergedDate);
        Bills bill = existingBillOpt.orElse(new Bills());

        bill.setVehicleNo(vehicleNo);
        bill.setTransportName(transportName);
        bill.setTripType(tripType);
        bill.setBillDate(mergedDate);
        bill.setTotal_amount(totalAmount);
        bill.setTotal_weekday_amount(totalWeekdayAmount);
        bill.setTotal_sunday_amount(totalSundayAmount);
        bill.setTotal_ton(totalTons);
        bill.setTotal_weekday_ton(totalWeekdayTons);
        bill.setTotal_sunday_ton(totalSundayTons);
        bill.setTotal_trips(totalTrips);
        bill.setPaymentDate(null);
        bill.setStatus(Status.UNDONE);

        if (bill.getBalance_amount() == null) bill.setBalance_amount(BigDecimal.ZERO);
        if (bill.getDiesel_amount() == null) bill.setDiesel_amount(BigDecimal.ZERO);
        if (bill.getTax() == null) bill.setTax(BigDecimal.ZERO);
        if (bill.getRto() == null) bill.setRto(BigDecimal.ZERO);

        billsRepository.save(bill);
    }

    @Transactional
    public Bills updateBillCharges(
            String vehicleNo,
            String billDate,
            BigDecimal diesel,
            boolean taxEnabled,
            BigDecimal taxAmount,
            boolean rtoEnabled,
            BigDecimal rtoAmount
    ) {
        List<Bills> bills = billsRepository.findAllByVehicleNoAndBillDate(vehicleNo, billDate);
        if (bills.isEmpty()) throw new RuntimeException("Bill not found...");
        Bills bill = bills.get(0);
        if (diesel == null) {
            throw new RuntimeException("Diesel amount is required");
        }
        bill.setDiesel_amount(diesel);
        BigDecimal finalTax = BigDecimal.ZERO;
        if (taxEnabled) {
            finalTax = (taxAmount != null) ? taxAmount : BigDecimal.ONE;
        }
        bill.setTax(finalTax);
        bill.setRto(rtoEnabled ? (rtoAmount != null ? rtoAmount : BigDecimal.ZERO) : BigDecimal.ZERO);
        BigDecimal balance = bill.getTotal_amount()
                .subtract(bill.getDiesel_amount())
                .subtract(bill.getTax())
                .subtract(bill.getRto());
        bill.setBalance_amount(balance);
        bill.setStatus(Status.DONE);
        bill.setMode_of_pay(PaymentMode.UNPAID);
        billsRepository.save(bill);

        List<Calculation> calculations = calculationRepository.findAllByVehicleNo(vehicleNo);
        for (Calculation calculation : calculations) {
            calculation.setStatus(Status.DONE);
        }
        calculationRepository.saveAll(calculations);

        moveCalculationsToWeekBills(bill.getVehicleNo());

        return bill;
    }

    private void moveCalculationsToWeekBills(String vehicleNo) {
        List<Calculation> doneCalculations = calculationRepository.findAllByVehicleNoAndStatus(vehicleNo, Status.DONE);

        if (doneCalculations.isEmpty()) return; // Nothing to move

        List<WeekBills> weekBillsList = new ArrayList<>();

        for (Calculation calc : doneCalculations) {
            WeekBills weekBill = new WeekBills();
            weekBill.setBillDate(calc.getBillDate());
            weekBill.setWeek(calc.getWeek());
            weekBill.setStatus(Status.DONE);
            weekBill.setTransportName(calc.getTransportName());
            weekBill.setVehicleNo(calc.getVehicleNo());
            weekBill.setTotal_amount(calc.getTotal_amount());
            weekBill.setWeekday_amount(calc.getWeekday_amount());
            weekBill.setSunday_amount(calc.getSunday_amount());
            weekBill.setTotal_ton(calc.getTotal_ton());
            weekBill.setWeekday_ton(calc.getWeekday_ton());
            weekBill.setSunday_ton(calc.getSunday_ton());
            weekBill.setTotal_trips(calc.getTotal_trips());
            weekBill.setWeekday_trip(calc.getWeekday_trip());
            weekBill.setSunday_trip(calc.getSunday_trip());
            weekBill.setTripType(calc.getTripType());

            weekBillsList.add(weekBill);
        }

        weekBillsRepository.saveAll(weekBillsList);

        calculationRepository.deleteAll(doneCalculations);
    }

    public List<Bills> getAllBills() {
        return billsRepository.findAll();
    }
}
