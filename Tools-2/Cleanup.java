import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class Cleanup {
    public static void main(String[] args) {
        System.out.println("Starting cleanup...");
        try {
            cleanOwnerDb();
            cleanSuiteDb();
            System.out.println("Cleanup completed successfully.");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private static void cleanOwnerDb() throws Exception {
        System.out.println("Cleaning Owner DB...");
        String url = "jdbc:postgresql://localhost:5432/anunextgen_owner";
        try (Connection conn = DriverManager.getConnection(url, "postgres", "password");
                Statement stmt = conn.createStatement()) {

            // Delete tenants and cascading relationships
            stmt.executeUpdate("DELETE FROM support_ticket");
            stmt.executeUpdate("DELETE FROM ticket_comment");
            stmt.executeUpdate("DELETE FROM usage_report");
            stmt.executeUpdate("DELETE FROM invoice");
            stmt.executeUpdate("DELETE FROM tenant");

            // Delete audit logs
            stmt.executeUpdate("DELETE FROM audit_log");

            // Keep the default platform admin, delete others
            stmt.executeUpdate("DELETE FROM platform_admin WHERE email != 'admin@anunextgen.com'");

            System.out.println("Owner DB cleaned.");
        }
    }

    private static void cleanSuiteDb() throws Exception {
        System.out.println("Cleaning Suite DB...");
        String url = "jdbc:postgresql://localhost:5433/anunextgen_suite";
        try (Connection conn = DriverManager.getConnection(url, "postgres", "password");
                Statement stmt = conn.createStatement()) {

            // Delete API Client data
            stmt.executeUpdate("DELETE FROM api_client_history");
            stmt.executeUpdate("DELETE FROM api_client_environments");
            stmt.executeUpdate("DELETE FROM api_client_requests");
            stmt.executeUpdate("DELETE FROM api_client_collections");

            // Delete snippets, chats, and other data
            stmt.executeUpdate("DELETE FROM snippets");
            stmt.executeUpdate("DELETE FROM chat_messages");
            // Check if chat_sessions exists based on entities
            try {
                stmt.executeUpdate("DELETE FROM chat_sessions");
            } catch (Exception e) {
            }
            try {
                stmt.executeUpdate("DELETE FROM chat_session");
            } catch (Exception e) {
            }
            try {
                stmt.executeUpdate("DELETE FROM chat_message");
            } catch (Exception e) {
            }

            // Delete logs and alerts
            stmt.executeUpdate("DELETE FROM user_events");
            stmt.executeUpdate("DELETE FROM audit_logs");
            stmt.executeUpdate("DELETE FROM security_alerts");
            stmt.executeUpdate("DELETE FROM ai_quotas");

            // Delete users and teams
            stmt.executeUpdate("DELETE FROM users");
            stmt.executeUpdate("DELETE FROM teams");

            // Keep model_routing_config
            // Keep license_info

            System.out.println("Suite DB cleaned.");
        }
    }
}
