-- Clean Owner DB
DELETE FROM invoices;
DELETE FROM usage_reports;
DELETE FROM ticket_comments;
DELETE FROM support_tickets;
DELETE FROM tenants;
DELETE FROM audit_logs;
DELETE FROM platform_admins WHERE email != 'admin@anunextgen.com';
