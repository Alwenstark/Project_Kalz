package com.project.kalz.Service;

import com.project.kalz.Model.Temp;
import com.project.kalz.Model.Week;
import com.project.kalz.Repository.TempRepository;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.text.DecimalFormat;
import java.util.*;

@Service
public class ReadFileService {

    @Autowired
    private TempRepository tempRepository;

    // --- Extract and Save Data ---
    public void extractAndSaveTruckData(String filePath, boolean clearTable) throws IOException {
        if (clearTable) {
            tempRepository.deleteAll();
            System.out.println("🧹 Temp table cleared before first insert.");
        }

        List<Map<String, String>> extractedData = extractTruckData(filePath);
        Map<String, Temp> truckMap = new HashMap<>();

        for (Map<String, String> row : extractedData) {
            String truckNo = normalizeTruckNo(row.get("TruckNo"));
            Temp temp = truckMap.getOrDefault(truckNo, new Temp());
            temp.setVehicleNo(truckNo);
            temp.setWeek(convertWeek(row.get("Week")));
            temp.setDate(getCurrentFormattedDate());

            String sheet = row.get("Sheet");
            int trips = Integer.parseInt(row.get("Trips"));
            double ton = Double.parseDouble(row.get("SumOfNet2"));

            if ("LST".equalsIgnoreCase(sheet)) {
                temp.setLst_trips(trips);
                temp.setLst_ton(ton);
            } else if ("Incentive".equalsIgnoreCase(sheet)) {
                temp.setIncentive_trips(trips);
                temp.setIncentive_ton(ton);
            }

            truckMap.put(truckNo, temp);
        }

        tempRepository.saveAll(new ArrayList<>(truckMap.values()));
        System.out.println("✅ Data saved from file: " + new File(filePath).getName());
    }

    // --- Excel Extraction ---
    public List<Map<String, String>> extractTruckData(String filePath) throws IOException {
        List<Map<String, String>> result = new ArrayList<>();
        String week = extractWeekFromFileName(filePath);

        try (FileInputStream fis = new FileInputStream(new File(filePath));
             Workbook workbook = createWorkbook(filePath, fis)) {

            for (String targetSheet : List.of("LST", "Incentive")) {
                Sheet sheet = workbook.getSheet(targetSheet);
                if (sheet == null) continue;

                int headerRowIndex = findHeaderRow(sheet);
                if (headerRowIndex == -1) continue;

                Row headerRow = sheet.getRow(headerRowIndex);
                Map<String, Integer> headerMap = getHeaderMap(headerRow);

                for (int i = headerRowIndex + 1; i <= sheet.getLastRowNum(); i++) {
                    Row row = sheet.getRow(i);
                    if (row == null) continue;

                    String truckNo = normalizeTruckNo(getValue(row, headerMap.get("TRUCK NO")));
                    String tripsStr = getValue(row, headerMap.get("TRIPS"));
                    String net2Str = getValue(row, headerMap.get("SUM OF NET2"));

                    if (truckNo.isEmpty() || tripsStr.isEmpty() || net2Str.isEmpty()) continue;

                    Map<String, String> rowData = new LinkedHashMap<>();
                    rowData.put("Sheet", targetSheet);
                    rowData.put("Week", week);
                    rowData.put("TruckNo", truckNo);
                    rowData.put("Trips", String.valueOf((int) Double.parseDouble(tripsStr)));
                    rowData.put("SumOfNet2", new DecimalFormat("0.00").format(Double.parseDouble(net2Str)));
                    result.add(rowData);
                }
            }
        }
        return result;
    }

    private static Workbook createWorkbook(String filePath, FileInputStream fis) throws IOException {
        if (filePath.toLowerCase().endsWith(".xlsx")) return new XSSFWorkbook(fis);
        return new HSSFWorkbook(fis);
    }

    private static int findHeaderRow(Sheet sheet) {
        for (int i = 0; i <= sheet.getLastRowNum(); i++) {
            Row row = sheet.getRow(i);
            if (row == null) continue;
            for (Cell cell : row) {
                String value = getCellValueAsString(cell).toUpperCase();
                if (value.contains("TRUCK") || value.contains("TRIPS")) return i;
            }
        }
        return -1;
    }

    private static Map<String, Integer> getHeaderMap(Row headerRow) {
        Map<String, Integer> map = new HashMap<>();
        for (Cell cell : headerRow) {
            map.put(getCellValueAsString(cell).trim().toUpperCase(), cell.getColumnIndex());
        }
        return map;
    }

    private static String getValue(Row row, Integer colIndex) {
        if (colIndex == null) return "";
        Cell cell = row.getCell(colIndex, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
        return getCellValueAsString(cell);
    }

    private static String getCellValueAsString(Cell cell) {
        if (cell == null) return "";
        switch (cell.getCellType()) {
            case STRING -> { return cell.getStringCellValue().trim(); }
            case NUMERIC -> {
                if (DateUtil.isCellDateFormatted(cell)) return cell.getDateCellValue().toString();
                return String.valueOf(cell.getNumericCellValue());
            }
            case BOOLEAN -> { return String.valueOf(cell.getBooleanCellValue()); }
            default -> { return ""; }
        }
    }

    private static String extractWeekFromFileName(String filePath) {
        String fileName = new File(filePath).getName().toUpperCase();
        if (fileName.contains("1WK")) return "WEEK1";
        if (fileName.contains("2WK")) return "WEEK2";
        if (fileName.contains("3WK")) return "WEEK3";
        if (fileName.contains("4WK")) return "WEEK4";
        return "UNKNOWN";
    }

    private static Week convertWeek(String weekStr) {
        return switch (weekStr) {
            case "WEEK1" -> Week.WEEK1;
            case "WEEK2" -> Week.WEEK2;
            case "WEEK3" -> Week.WEEK3;
            case "WEEK4" -> Week.WEEK4;
            default -> null;
        };
    }

    private static String getCurrentFormattedDate() {
        Calendar cal = Calendar.getInstance();
        int day = cal.get(Calendar.DAY_OF_MONTH);
        String month = cal.getDisplayName(Calendar.MONTH, Calendar.SHORT, Locale.ENGLISH).toUpperCase();
        int year = cal.get(Calendar.YEAR);
        return String.format("%02d-%s-%d", day, month, year);
    }

    // --- Process All Uploaded Files ---
    public void processAllUploadedFiles() {
        String folderPath = "uploads/";
        File folder = new File(folderPath);

        if (!folder.exists() || !folder.isDirectory()) {
            System.out.println("⚠️ Folder not found: " + folderPath);
            return;
        }

        File[] files = folder.listFiles((dir, name) ->
                name.toLowerCase().endsWith(".xls") || name.toLowerCase().endsWith(".xlsx")
        );

        if (files == null || files.length == 0) {
            System.out.println("📂 No Excel files found in " + folderPath);
            return;
        }

        System.out.println("📑 Found " + files.length + " Excel files to process.");

        boolean clearTable = true; // clear only before first file
        int processedCount = 0;

        for (File file : files) {
            String filePath = file.getAbsolutePath();
            try {
                System.out.println("🔄 Reading file: " + filePath);
                extractAndSaveTruckData(filePath, clearTable);

                clearTable = false; // after first file
                processedCount++;

            } catch (Exception e) {
                System.out.println("❌ Failed to process file: " + file.getName());
                e.printStackTrace();
            }
        }

        if (processedCount == files.length) {
            System.out.println("🧹 All files processed successfully. Deleting files...");
            for (File file : files) {
                if (file.delete()) {
                    System.out.println("🗑️ Deleted file: " + file.getName());
                } else {
                    System.out.println("⚠️ Could not delete file: " + file.getName());
                }
            }
        }

        System.out.println("✅ All uploaded files processed and cleaned up!");
    }

    private static String normalizeTruckNo(String truckNo) {
        if (truckNo == null) return "";
        return truckNo.replaceAll("\\s+", "").toUpperCase();
    }
}
