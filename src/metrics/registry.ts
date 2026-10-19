import {
  Counter,
  Gauge,
  Histogram,
  Registry,
  collectDefaultMetrics,
} from 'prom-client';

/**
 * One registry shared by the default Node metrics, the HTTP interceptor and the
 * business counters. Keeping it in a module (rather than creating a registry in
 * the controller) is what makes `http_requests_total` and the baseline
 * `trading_promotion_errors_total` visible on /metrics.
 */
export const registry = new Registry();
collectDefaultMetrics({ register: registry });

export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests handled.',
  labelNames: ['method', 'route', 'status'],
  registers: [registry],
});

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request latency in seconds.',
  labelNames: ['method', 'route'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [registry],
});

export const httpRequestsInFlight = new Gauge({
  name: 'http_requests_in_flight',
  help: 'HTTP requests currently being served.',
  labelNames: ['method'],
  registers: [registry],
});

export const promotionErrors = new Counter({
  name: 'trading_promotion_errors_total',
  help: 'Voucher/faucet/tier errors.',
  labelNames: ['operation'],
  registers: [registry],
});

export const vouchersRedeemed = new Counter({
  name: 'trading_vouchers_redeemed_total',
  help: 'Successfully redeemed vouchers.',
  labelNames: ['code'],
  registers: [registry],
});

export const voucherRejections = new Counter({
  name: 'trading_voucher_rejections_total',
  help: 'Voucher codes rejected for business reasons (not an internal error).',
  labelNames: ['reason'],
  registers: [registry],
});

export const faucetClaims = new Counter({
  name: 'trading_faucet_claims_total',
  help: 'Faucet claims credited.',
  registers: [registry],
});

export const tierLookups = new Counter({
  name: 'trading_tier_lookups_total',
  help: 'Fee tier lookups.',
  registers: [registry],
});
