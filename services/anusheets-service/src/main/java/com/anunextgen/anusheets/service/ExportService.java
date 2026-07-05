package com.anunextgen.anusheets.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExportService {

    private final ObjectMapper objectMapper;

    public byte[] toXlsx(String univerData) throws IOException {
        try (Workbook workbook = new XSSFWorkbook()) {
            JsonNode root = objectMapper.readTree(univerData);
            JsonNode sheets = root.get("sheets");

            if (sheets != null && sheets.isObject()) {
                sheets.fields().forEachRemaining(entry -> {
                    String sheetId = entry.getKey();
                    JsonNode sheetNode = entry.getValue();
                    String sheetName = sheetNode.get("name").asText();
                    
                    Sheet poiSheet = workbook.createSheet(sheetName);
                    
                    JsonNode cellData = sheetNode.get("cellData");
                    if (cellData != null && cellData.isObject()) {
                        cellData.fields().forEachRemaining(rowEntry -> {
                            int rowIndex = Integer.parseInt(rowEntry.getKey());
                            Row row = poiSheet.createRow(rowIndex);
                            
                            JsonNode cols = rowEntry.getValue();
                            if (cols.isObject()) {
                                cols.fields().forEachRemaining(colEntry -> {
                                    int colIndex = Integer.parseInt(colEntry.getKey());
                                    Cell cell = row.createCell(colIndex);
                                    
                                    JsonNode cellNode = colEntry.getValue();
                                    JsonNode vNode = cellNode.get("v");
                                    if (vNode != null) {
                                        if (vNode.isNumber()) {
                                            cell.setCellValue(vNode.asDouble());
                                        } else if (vNode.isBoolean()) {
                                            cell.setCellValue(vNode.asBoolean());
                                        } else {
                                            cell.setCellValue(vNode.asText());
                                        }
                                    }
                                    
                                    // Handle formulas
                                    JsonNode fNode = cellNode.get("f");
                                    if (fNode != null && fNode.isTextual()) {
                                        String formula = fNode.asText();
                                        if (formula.startsWith("=")) {
                                            cell.setCellFormula(formula.substring(1));
                                        } else {
                                            cell.setCellFormula(formula);
                                        }
                                    }
                                });
                            }
                        });
                    }
                });
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    public byte[] toCsv(String univerData, String targetSheetName) throws IOException {
        JsonNode root = objectMapper.readTree(univerData);
        JsonNode sheets = root.get("sheets");
        StringBuilder csv = new StringBuilder();

        if (sheets != null && sheets.isObject()) {
            sheets.fields().forEachRemaining(entry -> {
                JsonNode sheetNode = entry.getValue();
                String sheetName = sheetNode.get("name").asText();
                
                if (targetSheetName == null || targetSheetName.equalsIgnoreCase(sheetName)) {
                    JsonNode cellData = sheetNode.get("cellData");
                    if (cellData != null && cellData.isObject()) {
                        // For simplicity, we assume rows and columns are roughly sequential
                        // In a real app, we'd find the max row/col and iterate
                        cellData.fields().forEachRemaining(rowEntry -> {
                            JsonNode cols = rowEntry.getValue();
                            if (cols.isObject()) {
                                cols.fields().forEachRemaining(colEntry -> {
                                    JsonNode cellNode = colEntry.getValue();
                                    JsonNode vNode = cellNode.get("v");
                                    if (vNode != null) {
                                        csv.append(vNode.asText());
                                    }
                                    csv.append(",");
                                });
                                if (csv.length() > 0) csv.setLength(csv.length() - 1); // remove last comma
                                csv.append("\n");
                            }
                        });
                    }
                }
            });
        }
        return csv.toString().getBytes();
    }
}
