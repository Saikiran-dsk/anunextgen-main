package com.anunextgen.backend.service.impl;

import com.anunextgen.backend.service.ToolService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

@Service
public class ToolServiceImpl implements ToolService {

    private final ObjectMapper jsonMapper = new ObjectMapper();
    private final com.fasterxml.jackson.dataformat.xml.XmlMapper xmlMapper = new com.fasterxml.jackson.dataformat.xml.XmlMapper();
    private final com.fasterxml.jackson.dataformat.yaml.YAMLMapper yamlMapper = new com.fasterxml.jackson.dataformat.yaml.YAMLMapper();

    @Autowired
    private com.anunextgen.backend.service.AuditService auditService;

    @Override
    public String executeTool(String toolName, String input) {
        // Log execution
        auditService.logExecution(toolName, "anonymous", input.length());

        try {
            switch (toolName.toUpperCase()) {
                case "JSON_FORMAT":
                    Object json = jsonMapper.readValue(input, Object.class);
                    return jsonMapper.writerWithDefaultPrettyPrinter().writeValueAsString(json);
                case "XML_FORMAT":
                     // Basic XML format using Jackson
                     Object xmlObj = xmlMapper.readValue(input, Object.class);
                     return xmlMapper.writerWithDefaultPrettyPrinter().writeValueAsString(xmlObj);
                case "JSON_TO_XML":
                    Object jsonForXml = jsonMapper.readValue(input, Object.class);
                    return xmlMapper.writerWithDefaultPrettyPrinter().writeValueAsString(jsonForXml);
                case "XML_TO_JSON":
                    Object xmlForJson = xmlMapper.readValue(input, Object.class);
                    return jsonMapper.writerWithDefaultPrettyPrinter().writeValueAsString(xmlForJson);
                case "YAML_TO_JSON":
                    Object yamlForJson = yamlMapper.readValue(input, Object.class);
                    return jsonMapper.writerWithDefaultPrettyPrinter().writeValueAsString(yamlForJson);
                case "JSON_TO_YAML":
                    Object jsonForYaml = jsonMapper.readValue(input, Object.class);
                    return yamlMapper.writerWithDefaultPrettyPrinter().writeValueAsString(jsonForYaml);
                default:
                    return "Tool not supported yet: " + toolName;
            }
        } catch (Exception e) {
            return "Error executing tool: " + e.getMessage();
        }
    }
}
