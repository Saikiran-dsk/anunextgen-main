package com.anunextgen.anusheets.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Iterator;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImportService {

    private final ObjectMapper objectMapper;

    public String fromXlsx(MultipartFile file) throws IOException {
        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            ObjectNode root = objectMapper.createObjectNode();
            root.put("id", UUID.randomUUID().toString());
            root.put("appVersion", "0.1.0");
            root.put("locale", "en-US");
            
            ObjectNode sheets = objectMapper.createObjectNode();
            root.set("sheets", sheets);
            
            var sheetOrder = objectMapper.createArrayNode();
            root.set("sheetOrder", sheetOrder);

            for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
                Sheet poiSheet = workbook.getSheetAt(i);
                String sheetId = "sheet-" + UUID.randomUUID().toString().substring(0, 8);
                sheetOrder.add(sheetId);
                
                ObjectNode sheetData = objectMapper.createObjectNode();
                sheetData.put("id", sheetId);
                sheetData.put("name", poiSheet.getSheetName());
                sheetData.put("rowCount", Math.max(100, poiSheet.getLastRowNum() + 1));
                
                ObjectNode cellData = objectMapper.createObjectNode();
                sheetData.set("cellData", cellData);
                
                int maxCol = 0;
                for (Row row : poiSheet) {
                    ObjectNode rowNode = objectMapper.createObjectNode();
                    cellData.set(String.valueOf(row.getRowNum()), rowNode);
                    
                    for (Cell cell : row) {
                        maxCol = Math.max(maxCol, cell.getColumnIndex());
                        ObjectNode cellNode = objectMapper.createObjectNode();
                        rowNode.set(String.valueOf(cell.getColumnIndex()), cellNode);
                        
                        switch (cell.getCellType()) {
                            case NUMERIC:
                                cellNode.put("v", cell.getNumericCellValue());
                                cellNode.put("t", 2); // Number type in Univer
                                break;
                            case BOOLEAN:
                                cellNode.put("v", cell.getBooleanCellValue());
                                cellNode.put("t", 3); // Boolean type
                                break;
                            case FORMULA:
                                cellNode.put("f", "=" + cell.getCellFormula());
                                try {
                                    cellNode.put("v", cell.getNumericCellValue());
                                } catch (Exception e) {
                                    cellNode.put("v", cell.getStringCellValue());
                                }
                                break;
                            default:
                                cellNode.put("v", cell.getStringCellValue());
                                cellNode.put("t", 1); // String type
                        }
                    }
                }
                sheetData.put("columnCount", Math.max(26, maxCol + 1));
                sheets.set(sheetId, sheetData);
            }
            
            return objectMapper.writeValueAsString(root);
        }
    }
}
