CREATE TABLE spreadsheets (
    id UUID PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    title VARCHAR(500) NOT NULL,
    univer_data TEXT,
    status VARCHAR(50) NOT NULL,
    created_by VARCHAR(255) NOT NULL,
    updated_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    folder_id UUID,
    is_public BOOLEAN DEFAULT FALSE,
    sheet_count INTEGER DEFAULT 1
);

CREATE TABLE spreadsheet_versions (
    id UUID PRIMARY KEY,
    spreadsheet_id UUID NOT NULL REFERENCES spreadsheets(id),
    tenant_id VARCHAR(100) NOT NULL,
    univer_data TEXT NOT NULL,
    version_number INTEGER NOT NULL,
    saved_by VARCHAR(255),
    label VARCHAR(255),
    is_auto BOOLEAN DEFAULT TRUE,
    saved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE spreadsheet_permissions (
    id UUID PRIMARY KEY,
    spreadsheet_id UUID NOT NULL REFERENCES spreadsheets(id),
    tenant_id VARCHAR(100) NOT NULL,
    user_id VARCHAR(255),
    email VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE (spreadsheet_id, email)
);

CREATE INDEX idx_spreadsheets_tenant ON spreadsheets(tenant_id);
CREATE INDEX idx_spreadsheets_deleted ON spreadsheets(is_deleted);
CREATE INDEX idx_spreadsheet_versions_sheet ON spreadsheet_versions(spreadsheet_id);
CREATE INDEX idx_spreadsheet_permissions_sheet ON spreadsheet_permissions(spreadsheet_id);
CREATE INDEX idx_spreadsheet_permissions_email ON spreadsheet_permissions(email);
