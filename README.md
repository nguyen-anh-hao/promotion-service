# promotion-service

## Purpose

Owns incentives: VIP fee tiers, voucher redemption, a demo faucet and the trading leaderboard. It is deliberately off the critical trading path and never blocks an order. It does not move real money, book fees or enforce rebates at settlement.

## Domain knowledge

Fee tiers define maker and taker rates by thirty-day volume. The base tier is eight and ten basis points, the middle tier is four and eight, and the top tier pays makers a one basis point rebate while charging takers six.

Volume is currently derived from the account identifier rather than real trading history, which makes the demo deterministic but not economically meaningful. A rebate is a negative fee, so consumers must support negative rates rather than assuming a floor of zero.

Vouchers live in Redis hashes and fall back to two static demo codes. Redemption reports a credited amount and a reason but does not mark the code as used, so the same voucher can be redeemed repeatedly. The faucet endpoint returns a credit acknowledgement without contacting any balance service, which makes it a demo tool rather than a funding path.

The leaderboard is a Redis sorted set scored by volume, with deterministic mock rows when Redis is empty or unavailable. Every result is advisory: the order path caches fee rates and keeps working when this service is down.

## Decisions and consequences

**Stateless service with optional Redis.** No business state is kept in process memory, and missing Redis degrades to static demo behavior. That keeps local development easy but means vouchers and leaderboard entries are not durable without Redis.

**Deterministic policy functions.** Fee tiers are pure functions of an input, which makes tests and demos reproducible. The cost is that the current volume input is synthetic and must be replaced before production use.

**Advisory fee policy with caller-side caching.** The hot path caches rates for sixty seconds instead of calling this service for every order. This protects availability, at the price of up to a minute of stale pricing after a tier change.

**Eventual consistency by design.** Promotions never participate in a transaction with orders or settlement. The benefit is isolation from trading failures; the cost is that rewards and tiers can lag reality.

## Operations and known limits

The service listens on port 8084 and needs Redis for real vouchers and leaderboard data; without it, static tiers, demo vouchers and mock rows are returned. Redemption is not idempotent and does not consume inventory, so it cannot be used as a financial control. The faucet must not be exposed publicly as a source of funds.

Fee tiers are read by the order path but never verified at settlement, so a stale cache can temporarily charge the wrong rate. Leaderboard volume is recorded best effort and ignored on Redis errors. Logs and metrics are the only audit trail for redemptions today.

The fee model includes a rebate tier, so any consumer that clamps fees at zero will silently overcharge the top tier. The leaderboard falls back to mock accounts whenever the sorted set is empty, which can look like real data in a dashboard.

## Future direction

Business: real quest progress, cashback and referral programs are the intended direction; none are implemented.

Technical: consume trade events to accumulate volume, add a rules engine for tiered discounts, and move leaderboards to a streaming state store. Voucher redemption needs idempotency and inventory before it can carry value.

Boundaries: fee policy could move into a pricing service if rate logic outgrows deterministic tiers.
