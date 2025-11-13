package com.project.kalz.Service;

import com.project.kalz.Model.Bills;
import com.project.kalz.Model.Calculation;
import com.project.kalz.Model.Enum.PaymentMode;
import com.project.kalz.Model.Enum.PaymentStatus;
import com.project.kalz.Model.Enum.Status;
import com.project.kalz.Model.Enum.TripType;
import com.project.kalz.Model.TruckList;
import com.project.kalz.Model.WeekBills;
import com.project.kalz.Repository.BillsRepository;
import com.project.kalz.Repository.CalculationRepository;
import com.project.kalz.Repository.TruckListRepository;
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

    @Autowired
    private TruckListRepository truckListRepository;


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
        String transportName = getValidTransportName(
                group.get(0).getVehicleNo(),
                group.get(0).getTransportName()
        );
        var tripType = group.get(0).getTripType();

        boolean hasRound = false;
        boolean hasStraight = false;

        TripType mergedTripType = null;
        for (Calculation calc : group) {
            totalAmount = totalAmount.add(calc.getTotal_amount());
            totalWeekdayAmount = totalWeekdayAmount.add(calc.getWeekday_amount());
            totalSundayAmount = totalSundayAmount.add(calc.getSunday_amount());
            totalTons = totalTons.add(calc.getTotal_ton());
            totalWeekdayTons += calc.getWeekday_ton();
            totalSundayTons = totalSundayTons.add(calc.getSunday_ton());
            totalTrips += calc.getTotal_trips();

            if (calc.getTripType() != null) {
                switch (calc.getTripType()) {
                    case ROUND -> hasRound = true;
                    case STRAIGHT -> hasStraight = true;
                    case ROUND_AND_STRAIGHT -> {
                        hasRound = true;
                        hasStraight = true;
                    }
                }
            }

            String mergedDate = firstDate + " to " + lastDate;

            if (hasRound && hasStraight) {
                mergedTripType = TripType.ROUND_AND_STRAIGHT;
            } else if (hasRound) {
                mergedTripType = TripType.ROUND;
            } else if (hasStraight) {
                mergedTripType = TripType.STRAIGHT;
            } else {
                mergedTripType = null;
            }

            String[] parts = calc.getBillDate().split(" to ");
            if (parts.length == 2) {
                if (firstDate == null || parts[0].compareTo(firstDate) < 0) firstDate = parts[0];
                if (lastDate == null || parts[1].compareTo(lastDate) > 0) lastDate = parts[1];
            }
        }

        String mergedDate = firstDate + " to " + lastDate;

        Optional<Bills> existingBillOpt = billsRepository.findByVehicleNoAndBillDate(vehicleNo, mergedDate);
        Bills bill = existingBillOpt.orElse(new Bills());

        bill.setVehicleNo(vehicleNo);
        bill.setTransportName(transportName);

        bill.setTripType(mergedTripType);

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

        if (diesel == null) throw new RuntimeException("Diesel amount is required");

        bill.setDiesel_amount(diesel);
        BigDecimal finalTax = taxEnabled ? (taxAmount != null ? taxAmount : BigDecimal.ONE) : BigDecimal.ZERO;
        bill.setTax(finalTax);
        bill.setRto(rtoEnabled ? (rtoAmount != null ? rtoAmount : BigDecimal.ZERO) : BigDecimal.ZERO);

        BigDecimal balance = bill.getTotal_amount()
                .subtract(bill.getDiesel_amount())
                .subtract(bill.getTax())
                .subtract(bill.getRto());

        bill.setBalance_amount(balance);
        bill.setStatus(Status.DONE);
        bill.setPayment_status(PaymentStatus.UNPAID);
        billsRepository.save(bill);

        // ✅ Update only matching week calculations
        String[] parts = billDate.split(" to ");
        if (parts.length == 2) {
            String billStart = parts[0].trim();
            String billEnd = parts[1].trim();

            List<Calculation> calculations = calculationRepository.findAllByVehicleNo(vehicleNo);
            List<Calculation> matchingCalcs = calculations.stream()
                    .filter(calc -> {
                        String[] calcParts = calc.getBillDate().split(" to ");
                        if (calcParts.length != 2) return false;

                        String calcStart = calcParts[0].trim();
                        String calcEnd = calcParts[1].trim();

                        return (calcStart.compareTo(billStart) >= 0 && calcEnd.compareTo(billEnd) <= 0);
                    })
                    .collect(Collectors.toList());

            for (Calculation calc : matchingCalcs) {
                calc.setStatus(Status.DONE);
            }
            calculationRepository.saveAll(matchingCalcs);

            // ✅ Move only these week calculations to WeekBills
            moveCalculationsToWeekBills(vehicleNo, billDate);
        }

        return bill;
    }

    private void moveCalculationsToWeekBills(String vehicleNo, String billDate) {
        String[] billDateParts = billDate.split(" to ");
        if (billDateParts.length != 2) return;

        String billStart = billDateParts[0].trim();
        String billEnd = billDateParts[1].trim();

        List<Calculation> doneCalculations = calculationRepository
                .findAllByVehicleNoAndStatus(vehicleNo, Status.DONE)
                .stream()
                .filter(calc -> {
                    String[] calcParts = calc.getBillDate().split(" to ");
                    if (calcParts.length != 2) return false;

                    String calcStart = calcParts[0].trim();
                    String calcEnd = calcParts[1].trim();

                    // Include this calculation if its range is within the main bill range
                    return (calcStart.compareTo(billStart) >= 0 && calcEnd.compareTo(billEnd) <= 0);
                })
                .collect(Collectors.toList());

        if (doneCalculations.isEmpty()) {
            System.out.println("⚠️ No matching week bills found for: " + billDate);
            return;
        }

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

        System.out.println("✅ Moved " + weekBillsList.size() + " week bills for vehicle " + vehicleNo);
    }

    public Bills updatePayment(String vehicleNo, String billDate, String paymentDate, String mode_Of_Pay) {
        List<Bills> bills = billsRepository.findAllByVehicleNoAndBillDate(vehicleNo, billDate);

        if (bills.isEmpty()) {
            throw new RuntimeException("❌ No bills found for vehicle: " + vehicleNo + " and bill date: " + billDate);
        }
        Bills bill = bills.get(0);

        PaymentMode modeOfPay;
        try {
            modeOfPay = PaymentMode.valueOf(mode_Of_Pay.trim());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("❌ Invalid payment mode: " + mode_Of_Pay +
                    ". Allowed: " + Arrays.toString(PaymentMode.values()));
        }

        bill.setMode_of_pay(modeOfPay);

        bill.setPaymentDate(paymentDate != null && !paymentDate.isEmpty() ? paymentDate : "Not Provided");

        if (bill.getPayment_status() == PaymentStatus.UNPAID) {
            bill.setPayment_status(PaymentStatus.PAID);
        }

        billsRepository.save(bill);

        System.out.println("✅ Payment updated for vehicle: " + vehicleNo +
                ", Mode: " + modeOfPay +
                ", Payment Date: " + bill.getPaymentDate());

        return bill;
    }

    private String getValidTransportName(String vehicleNo, String currentTransportName) {
        if (currentTransportName != null &&
                !currentTransportName.trim().isEmpty() &&
                !"UNKNOWN".equalsIgnoreCase(currentTransportName.trim())) {
            return currentTransportName.trim();
        }

        return truckListRepository.findByVehicleNo(vehicleNo)
                .map(TruckList::getTransportName)
                .orElse(currentTransportName);
    }


    public List<Bills> getDoneBills() {
        return billsRepository.findAllByStatus(Status.DONE);
    }

    public List<Bills> getUndoneBills() {
        return billsRepository.findAllByStatus(Status.UNDONE);
    }

    public List<Bills> getAllBills() {
        return billsRepository.findAll();
    }

    public long getUnpaidBillsCount() {
        return billsRepository.findAll().stream()
                .filter(bill -> bill.getPayment_status() == PaymentStatus.UNPAID)
                .count();
    }

}
