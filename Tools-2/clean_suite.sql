-- Clean Suite DB
DELETE FROM api_client_history;
DELETE FROM api_client_environments;
DELETE FROM api_client_requests;
DELETE FROM api_client_collections;

DELETE FROM snippets;
DELETE FROM chat_messages;
DELETE FROM chat_sessions;
DELETE FROM user_events;
DELETE FROM audit_logs;
DELETE FROM security_alerts;
DELETE FROM ai_quotas;

DELETE FROM users;
DELETE FROM teams;
