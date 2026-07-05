export { default as XmlFormatter } from './XmlFormatter';
export { default as XmlMinifier } from './XmlMinifier';
export { default as XmlViewer } from './XmlViewer';
export { default as XmlPrettyPrint } from './XmlPrettyPrint';
export { default as XmlValidator } from './XmlValidator';
export { default as XmlEditor } from './XmlEditor';
export { default as XmlParser } from './XmlParser';
export { default as WsdlFormatter } from './WsdlFormatter';
export { default as SoapFormatter } from './SoapFormatter';
export { default as XPathTester } from './XPathTester';

export const xmlTools = [
  {
    id: 'xml-formatter',
    name: 'XML Formatter',
    description: 'Format and beautify XML documents with customizable indentation and options',
    category: 'XML Tools',
    component: XmlFormatter,
    icon: 'Code',
    tags: ['xml', 'format', 'beautify', 'indent', 'pretty print']
  },
  {
    id: 'xml-minifier',
    name: 'XML Minifier',
    description: 'Compress XML documents by removing whitespace, comments, and unnecessary formatting',
    category: 'XML Tools',
    component: XmlMinifier,
    icon: 'Minimize',
    tags: ['xml', 'minify', 'compress', 'optimize', 'size']
  },
  {
    id: 'xml-viewer',
    name: 'XML Viewer',
    description: 'Interactive tree view of XML structure with search and statistics',
    category: 'XML Tools',
    component: XmlViewer,
    icon: 'Eye',
    tags: ['xml', 'viewer', 'tree', 'structure', 'visualization']
  },
  {
    id: 'xml-pretty-print',
    name: 'XML Pretty Print',
    description: 'Transform minified XML into a readable, well-formatted structure',
    category: 'XML Tools',
    component: XmlPrettyPrint,
    icon: 'FileText',
    tags: ['xml', 'pretty print', 'format', 'readable', 'indent']
  },
  {
    id: 'xml-validator',
    name: 'XML Validator',
    description: 'Validate XML documents for well-formedness and structural correctness',
    category: 'XML Tools',
    component: XmlValidator,
    icon: 'CheckCircle',
    tags: ['xml', 'validate', 'well-formed', 'syntax', 'errors']
  },
  {
    id: 'xml-editor',
    name: 'XML Editor',
    description: 'Advanced XML editing with syntax highlighting, validation, and formatting',
    category: 'XML Tools',
    component: XmlEditor,
    icon: 'Code',
    tags: ['xml', 'editor', 'syntax highlighting', 'validation', 'formatting']
  },
  {
    id: 'xml-parser',
    name: 'XML Parser',
    description: 'Parse XML documents and convert to structured data formats (JSON, YAML, CSV)',
    category: 'XML Tools',
    component: XmlParser,
    icon: 'Database',
    tags: ['xml', 'parser', 'json', 'yaml', 'csv', 'convert']
  },
  {
    id: 'wsdl-formatter',
    name: 'WSDL Formatter',
    description: 'Format and beautify WSDL (Web Services Description Language) documents',
    category: 'XML Tools',
    component: WsdlFormatter,
    icon: 'Settings',
    tags: ['wsdl', 'xml', 'web services', 'format', 'soap']
  },
  {
    id: 'soap-formatter',
    name: 'SOAP Formatter',
    description: 'Format and beautify SOAP (Simple Object Access Protocol) messages',
    category: 'XML Tools',
    component: SoapFormatter,
    icon: 'Send',
    tags: ['soap', 'xml', 'web services', 'format', 'messages']
  },
  {
    id: 'xpath-tester',
    name: 'XPath Tester',
    description: 'Test and evaluate XPath expressions against XML documents',
    category: 'XML Tools',
    component: XPathTester,
    icon: 'Search',
    tags: ['xpath', 'xml', 'query', 'test', 'evaluate', 'expressions']
  }
];