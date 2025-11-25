package com.project.kalz.Service;

import com.project.kalz.Model.Temp;
import com.project.kalz.Model.Enum.TripType;
import com.project.kalz.Model.Enum.Week;
import com.project.kalz.Repository.TempRepository;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.text.DecimalFormat;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ReadFileService {

    @Autowired
    private TempRepository tempRepository;

//    // --- Extract and Save Data ---
//    public void extractAndSaveTruckData(String filePath, boolean clearTable) throws IOException {
//        if (clearTable) {
//            tempRepository.deleteAll();
//            System.out.println("🧹 Temp table cleared before first insert.");
//        }
//
//        List<Map<String, String>> extractedData = extractTruckData(filePath);
//        Map<String, Temp> truckMap = new HashMap<>();
//
//        for (Map<String, String> row : extractedData) {
//            String truckNo = normalizeTruckNo(row.get("TruckNo"));
//            Temp temp = truckMap.getOrDefault(truckNo, new Temp());
//            temp.setVehicleNo(truckNo);
//            temp.setWeek(convertWeek(row.get("Week")));
//            temp.setDate(row.getOrDefault("FromDate", "") + " to " + row.getOrDefault("ToDate", ""));
//
//            // --- TripType conversion with abbreviation ---
//            String tripTypeStr = row.getOrDefault("TripType", "").toUpperCase().trim();
//            if (!tripTypeStr.isEmpty()) {
//                switch (tripTypeStr) {
//                    case "R" -> temp.setTripType(TripType.ROUND);
//                    case "D" -> temp.setTripType(TripType.STRAIGHT);
//                    default -> System.out.println("⚠️ Unknown TripType: " + tripTypeStr);
//                }
//            }
//
//            String sheet = row.get("Sheet");
//            int trips = Integer.parseInt(row.get("Trips"));
//            double ton = Double.parseDouble(row.get("SumOfNet2"));
//
//            if ("LST".equalsIgnoreCase(sheet)) {
//                temp.setLst_trips(trips);
//                temp.setLst_ton(ton);
//            } else if ("Incentive".equalsIgnoreCase(sheet)) {
//                temp.setIncentive_trips(trips);
//                temp.setIncentive_ton(ton);
//            }
//
//            truckMap.put(truckNo, temp);
//        }
//
//        tempRepository.saveAll(new ArrayList<>(truckMap.values()));
//        System.out.println("✅ Data saved from file: " + new File(filePath).getName());
//    }

    public void extractAndSaveTruckData(String filePath, boolean clearTable) throws IOException {

        if (clearTable) {
            tempRepository.deleteAll();
            System.out.println("🧹 Temp table cleared before first insert.");
        }

        List<Map<String, String>> extractedData = extractTruckData(filePath);

        // TruckNo + TripType is the key
        Map<String, Temp> truckMap = new HashMap<>();

        for (Map<String, String> row : extractedData) {

            String truckNo = normalizeTruckNo(row.get("TruckNo"));
            String tripTypeStr = row.getOrDefault("TripType", "").toUpperCase().trim();
            String sheet = row.get("Sheet");

            // Unique aggregation key
            String key = truckNo + "_" + tripTypeStr;

            Temp temp = truckMap.getOrDefault(key, new Temp());

            // --- Base Information ---
            temp.setVehicleNo(truckNo);
            temp.setWeek(convertWeek(row.get("Week")));
            temp.setDate(row.getOrDefault("FromDate", "") + " to " + row.getOrDefault("ToDate", ""));

            // --- TripType Conversion ---
            if (tripTypeStr.equals("R")) {
                temp.setTripType(TripType.ROUND);
            } else if (tripTypeStr.equals("D")) {
                temp.setTripType(TripType.STRAIGHT);
            } else {
                System.out.println("⚠️ Unknown TripType: " + tripTypeStr);
            }

            // --- SUM trips & tons ---
            int trips = Integer.parseInt(row.get("Trips"));
            double ton = Double.parseDouble(row.get("SumOfNet2"));

            if ("LST".equalsIgnoreCase(sheet)) {
                temp.setLst_trips(temp.getLst_trips() + trips);
                temp.setLst_ton(temp.getLst_ton() + ton);
            }

            if ("INCENTIVE".equalsIgnoreCase(sheet)) {
                temp.setIncentive_trips(temp.getIncentive_trips() + trips);
                temp.setIncentive_ton(temp.getIncentive_ton() + ton);
            }

            // Put back into map
            truckMap.put(key, temp);
        }

        // Save final merged records
        tempRepository.saveAll(truckMap.values());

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

                Map<String, String> dateRange = extractDateRange(sheet);
                String fromDate = dateRange.getOrDefault("fromDate", "N/A");
                String toDate = dateRange.getOrDefault("toDate", "N/A");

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
                    String tripType = getMergedCellValue(row, headerMap.get("TRIP"), sheet); // <-- merged cell fix

                    if (truckNo.isEmpty() || tripsStr.isEmpty() || net2Str.isEmpty()) continue;

                    Map<String, String> rowData = new LinkedHashMap<>();
                    rowData.put("Sheet", targetSheet);
                    rowData.put("Week", week);
                    rowData.put("TruckNo", truckNo);
                    rowData.put("Trips", String.valueOf((int) Double.parseDouble(tripsStr)));
                    rowData.put("SumOfNet2", new DecimalFormat("0.00").format(Double.parseDouble(net2Str)));
                    rowData.put("TripType", tripType); // still String here for conversion
                    rowData.put("FromDate", fromDate);
                    rowData.put("ToDate", toDate);
                    result.add(rowData);
                }
            }
        }
        return result;
    }

    // --- Handle merged cells ---
    private static String getMergedCellValue(Row row, Integer colIndex, Sheet sheet) {

        if (colIndex == null) return "";

        Cell cell = row.getCell(colIndex, Row.MissingCellPolicy.RETURN_BLANK_AS_NULL);

        // Case 1: Cell has value normally
        if (cell != null && cell.getCellType() != CellType.BLANK) {
            return getCellValueAsString(cell);
        }

        // Case 2: Handle merged regions fully
        int rowIndex = row.getRowNum();

        for (int i = 0; i < sheet.getNumMergedRegions(); i++) {
            CellRangeAddress merged = sheet.getMergedRegion(i);

            if (merged.isInRange(rowIndex, colIndex)) {
                Row firstRow = sheet.getRow(merged.getFirstRow());
                Cell firstCell = firstRow.getCell(colIndex);
                return getCellValueAsString(firstCell);
            }
        }

        // Case 3: Fallback upward scan
        int up = rowIndex;
        while (up > 0) {
            up--;
            Row r = sheet.getRow(up);
            if (r == null) continue;
            Cell c = r.getCell(colIndex, Row.MissingCellPolicy.RETURN_BLANK_AS_NULL);
            if (c != null && c.getCellType() != CellType.BLANK) {
                return getCellValueAsString(c);
            }
        }

        return "";
    }


    private static Map<String, String> extractDateRange(Sheet sheet) {
        Map<String, String> dateRange = new HashMap<>();
        try {
            for (int r = 0; r < 4; r++) {
                Row row = sheet.getRow(r);
                if (row == null) continue;

                for (int c = 0; c < 5; c++) {
                    Cell cell = row.getCell(c);
                    if (cell == null || cell.getCellType() != CellType.STRING) continue;

                    String text = cell.getStringCellValue()
                            .replaceAll("[^\\x20-\\x7E]", " ")
                            .replaceAll("\\s+", " ")
                            .trim();

                    if (text.isEmpty()) continue;

                    Pattern pattern = Pattern.compile("(\\d{1,2}[-/]\\d{1,2}[-/]\\d{2,4})\\s*(?:to|TO|-|–)\\s*(\\d{1,2}[-/]\\d{1,2}[-/]\\d{2,4})");
                    Matcher matcher = pattern.matcher(text);

                    if (matcher.find()) {
                        dateRange.put("fromDate", matcher.group(1));
                        dateRange.put("toDate", matcher.group(2));
                        System.out.println("📅 Found date range in cell [" + r + "," + c + "]: " +
                                matcher.group(1) + " → " + matcher.group(2));
                        return dateRange;
                    }
                }
            }
            System.out.println("⚠️ Date range not found in sheet: " + sheet.getSheetName());
        } catch (Exception e) {
            System.out.println("❌ Error extracting date range: " + e.getMessage());
        }
        return dateRange;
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

    public void processAllUploadedFiles() {
        String folderPath = "temps/";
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

        boolean clearTable = true;
        int processedCount = 0;

        for (File file : files) {
            String filePath = file.getAbsolutePath();
            try {
                System.out.println("🔄 Reading file: " + filePath);
                extractAndSaveTruckData(filePath, clearTable);

                clearTable = false;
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
