import com.anunextgen.billing.entity.Subscription;
import com.anunextgen.billing.service.BillingService;
import com.anunextgen.billing.service.RazorpayService;
import com.razorpay.RazorpayException;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {
    private final BillingService billingService;

    @PostMapping("/trial/{tenantId}")
    public ResponseEntity<Subscription> startTrial(@PathVariable String tenantId) {
        return ResponseEntity.ok(billingService.startTrial(tenantId));
    }

    @PostMapping("/initiate-trial")
    public ResponseEntity<Subscription> initiateTrial(@RequestBody java.util.Map<String, String> request) {
        return ResponseEntity.ok(billingService.startTrial(request.get("tenantId")));
    }

    @GetMapping("/status/{tenantId}")
    public ResponseEntity<Boolean> getStatus(@PathVariable String tenantId) {
        return ResponseEntity.ok(billingService.isSubscriptionActive(tenantId));
    }

    private final RazorpayService razorpayService;

    @PostMapping("/create-order")
    public ResponseEntity<String> createOrder(@RequestBody OrderRequest request) throws RazorpayException {
        return ResponseEntity.ok(billingService.createPaymentOrder(request.getTenantId(), request.getPlan()));
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<String> verifyPayment(@RequestBody PaymentVerificationRequest request) {
        boolean isValid = razorpayService.verifyPayment(request.getOrderId(), request.getPaymentId(), request.getSignature());
        if (isValid) {
            billingService.upgradePlan(request.getTenantId(), request.getPlan());
            return ResponseEntity.ok("Payment Verified and Plan Upgraded");
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid Payment Signature");
    }

    @Data
    public static class OrderRequest {
        private String tenantId;
        private String plan;
    }

    @Data
    public static class PaymentVerificationRequest {
        private String tenantId;
        private String plan;
        private String orderId;
        private String paymentId;
        private String signature;
    }
}
