-- 0025: Register Xazna as a payment gateway.
--
-- Isolated in its own migration on purpose: Postgres forbids USING a value
-- added by `alter type ... add value` inside the same transaction that adds
-- it, and `supabase db push` runs each migration file in one transaction.
-- 0026 creates the tables/functions that reference 'xazna' at runtime.

alter type payment_gateway add value if not exists 'xazna';
