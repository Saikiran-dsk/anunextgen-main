package com.anunextgen.admin.service;

import com.razorpay.Order;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import jakarta.annotation.PostConstruct;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class RazorpayService {

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    private RazorpayClient client;

    @PostConstruct
    public void init() throws RazorpayException {
        this.client = new RazorpayClient(keyId, keySecret);
    }

public List<Map<String, Object>> getBillingHistory() {
    List<Map<String, Object>> history = new ArrayList<>();
    try {
        // Fetch all payments from Razorpay
        JSONObject options = new JSONObject();
        options.put("count", 100); // Adjust as needed
        List<Payment> payments = client.payments.fetchAll(options);

        for (Payment payment : payments) {
            Map<String, Object> tx = new HashMap<>();
            tx.put("id", payment.get("id"));
            tx.put("amount", Double.parseDouble(payment.get("amount").toString()) / 100.0); // Convert from paise to rupees
            tx.put("status", payment.get("status").toString().toUpperCase());
            long createdAt = Long.parseLong(payment.get("created_at").toString());
            LocalDate date = Instant.ofEpochSecond(createdAt).atZone(ZoneId.systemDefault()).toLocalDate();
            tx.put("date", date.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));

            // Get order details to find tenant and plan
            String orderId = payment.get("order_id").toString();
            if (orderId != null && !orderId.isEmpty()) {
                try {
                    com.razorpay.Order order = client.orders.fetch(orderId);
                    String receipt = order.get("receipt").toString();
                    if (receipt.startsWith("receipt_")) {
                        tx.put("tenant", receipt.substring(8)); // Remove "receipt_"
                    }
                    // For plan, we might need to store in notes or metadata
                    // For now, assume based on amount
                    double amt = (Double) tx.get("amount");
                    if (amt == 49.0) {
                        tx.put("plan", "Premium");
                    } else if (amt == 249.0) {
                        tx.put("plan", "Enterprise");
                    } else {
                        tx.put("plan", "Starter");
                    }
                } catch (RazorpayException e) {
                    tx.put("tenant", "Unknown");
                    tx.put("plan", "Unknown");
                }
            } else {
                tx.put("tenant", "Unknown");
                tx.put("plan", "Unknown");
            }

            history.add(tx);
        }
    } catch (RazorpayException e) {
        // Handle exception
        e.printStackTrace();
    }
    return history;
}

public double getTotalRevenue() throws RazorpayException {
    double totalRevenue = 0.0;
    try {
        // Fetch all payments from Razorpay
        JSONObject options = new JSONObject();
        options.put("count", 100); // Adjust as needed
        List<Payment> payments = client.payments.fetchAll(options);

        for (Payment payment : payments) {
            // Only count successful payments
            if ("captured".equals(payment.get("status"))) {
                double amount = Double.parseDouble(payment.get("amount").toString()) / 100.0; // Convert from paise to rupees
                totalRevenue += amount;
            }
        }
    } catch (RazorpayException e) {
        // Handle exception
        e.printStackTrace();
    }
    return totalRevenue;
}
}