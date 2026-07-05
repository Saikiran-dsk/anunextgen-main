-- V2__Add_plans.sql

CREATE TABLE IF NOT EXISTS plans (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description VARCHAR(1000),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    max_users INTEGER,
    billing_cycle VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS plan_features (
    plan_id BIGINT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    feature VARCHAR(500) NOT NULL
);

-- Insert default plans
INSERT INTO plans (name, price, description, active, max_users, billing_cycle) VALUES
('Starter', 0.00, 'Free plan for small teams', true, 5, 'monthly'),
('Premium', 49.00, 'Advanced features for growing teams', true, 50, 'monthly'),
('Enterprise', 249.00, 'Full-featured plan for large organizations', true, NULL, 'monthly')
ON CONFLICT (name) DO NOTHING;

INSERT INTO plan_features (plan_id, feature) VALUES
(1, 'Basic collaboration tools'),
(1, '5 users'),
(1, '1GB storage'),
(2, 'All Starter features'),
(2, 'Advanced analytics'),
(2, '50 users'),
(2, '10GB storage'),
(3, 'All Premium features'),
(3, 'Unlimited users'),
(3, 'Unlimited storage'),
(3, 'Priority support');