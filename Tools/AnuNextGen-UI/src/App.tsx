import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './components/Layout/DashboardLayout';
import JsonFormatter from './pages/tool/JsonFormatter';
import XmlFormatter from './pages/tool/XmlFormatter';
import HtmlTools from './pages/tool/HtmlTools';
import CssTools from './pages/tool/CssTools';
import YamlTools from './pages/tool/YamlTools';
import CsvTools from './pages/tool/CsvTools';
import EscaperTools from './pages/tool/EscaperTools';
import Base64Utils from './pages/tool/Base64Utils';
import UrlEncoder from './pages/tool/UrlEncoder';
import Converter from './pages/tool/Converter';
import Home from './pages/Home';
import './i18n/config';

import DataToClass from './pages/tool/DataToClass';
import CodeFormatter from './pages/tool/CodeFormatter';
import JwtUtils from './pages/tool/JwtUtils';
import StringUtils from './pages/tool/StringUtils';

function App() {
    return (
        <Router>
            <DashboardLayout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/json/formatter" element={<JsonFormatter />} />
                    <Route path="/xml/formatter" element={<XmlFormatter />} />
                    <Route path="/html/tools" element={<HtmlTools />} />
                    <Route path="/css/tools" element={<CssTools />} />
                    <Route path="/yaml/tools" element={<YamlTools />} />
                    <Route path="/csv/tools" element={<CsvTools />} />
                    <Route path="/data/toclass" element={<DataToClass />} />
                    <Route path="/code/formatter" element={<CodeFormatter />} />
                    <Route path="/utils/jwt" element={<JwtUtils />} />
                    <Route path="/utils/string" element={<StringUtils />} />
                    <Route path="/utils/escaper" element={<EscaperTools />} />
                    <Route path="/utils/base64" element={<Base64Utils />} />
                    <Route path="/utils/url" element={<UrlEncoder />} />

                    {/* Converters */}
                    <Route path="/converter/json-to-xml" element={<Converter toolId="JSON_TO_XML" title="JSON to XML" sourceLang="json" targetLang="xml" />} />
                    <Route path="/converter/xml-to-json" element={<Converter toolId="XML_TO_JSON" title="XML to JSON" sourceLang="xml" targetLang="json" />} />
                    <Route path="/converter/yaml-to-json" element={<Converter toolId="YAML_TO_JSON" title="YAML to JSON" sourceLang="yaml" targetLang="json" />} />
                    <Route path="/converter/json-to-yaml" element={<Converter toolId="JSON_TO_YAML" title="JSON to YAML" sourceLang="json" targetLang="yaml" />} />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </DashboardLayout>
        </Router>
    );
}

export default App;
