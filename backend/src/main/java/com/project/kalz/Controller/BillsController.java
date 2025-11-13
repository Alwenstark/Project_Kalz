package com.project.kalz.Controller;

import com.project.kalz.Model.Bills;
import com.project.kalz.Model.Enum.PaymentMode;
import com.project.kalz.Service.BillsService;
import com.project.kalz.Service.ReadFileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
public class BillsController {

    @Autowired
    private BillsService billsService;

    @Autowired
    private ReadFileService readFileService;

    @GetMapping("/get/done_bills")
    public List<Bills> getDoneBills(){
        return billsService.getDoneBills();
    }

    @GetMapping("/get/undone_bills")
    public List<Bills> getUndoneBills(){
        return billsService.getUndoneBills();
    }

    @GetMapping("/get/bills")
    public List<Bills> getAllBills(){
        return billsService.getAllBills();
    }

    @GetMapping("/get/unpaid_bills_count")
    public Long getUnpaidBillsCount(){ return billsService.getUnpaidBillsCount();}

    @PutMapping("/calculate")
    public Bills updateBillCharges(
            @RequestParam String vehicleNo,
            @RequestParam String billDate,
            @RequestParam BigDecimal diesel,
            @RequestParam(required = false, defaultValue = "true") boolean taxEnabled,
            @RequestParam(required = false) BigDecimal taxAmount,
            @RequestParam(required = false, defaultValue = "true") boolean rtoEnabled,
            @RequestParam(required = false) BigDecimal rtoAmount
    ) {
        return billsService.updateBillCharges(
                vehicleNo, billDate, diesel, taxEnabled, taxAmount, rtoEnabled, rtoAmount
        );
    }

    @PutMapping("/updatePayment")
    public Bills updatePayment(
            @RequestParam String vehicleNo,
            @RequestParam String billDate,
            @RequestParam String paymentDate,
            @RequestParam String modeOfPay
    ) {
        return billsService.updatePayment(vehicleNo, billDate, paymentDate, modeOfPay);
    }


    @PostMapping("/uploads")
    public String uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            // ✅ Define a stable folder inside project
            File folder = new File("temps"); // relative to project root
            if (!folder.exists()) {
                folder.mkdirs(); // create folder if it doesn't exist
            }

            // Save the uploaded file here
            File dest = new File(folder, file.getOriginalFilename());
            file.transferTo(dest);

            // Process the file
            readFileService.extractAndSaveTruckData(dest.getAbsolutePath(), false);

            return "✅ File uploaded and processed: " + file.getOriginalFilename();
        } catch (Exception e) {
            e.printStackTrace();
            return "❌ Failed to upload/process file: " + file.getOriginalFilename() + "\n" + e;
        }
    }

}
