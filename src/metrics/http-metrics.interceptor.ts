import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import {
  httpRequestDuration,
  httpRequestsInFlight,
  httpRequestsTotal,
  promotionErrors,
} from './registry';

/**
 * RED metrics for every Nest route. The interceptor intentionally records after
 * the response finishes so `statusCode` reflects exception filters as well.
 */
@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();
    const method = req.method || 'UNKNOWN';
    const route = req.route?.path || req.originalUrl?.split('?')[0] || 'unknown';
    const startedAt = process.hrtime.bigint();

    httpRequestsInFlight.inc({ method });

    return next.handle().pipe(
      finalize(() => {
        const status = String(res.statusCode || 200);
        const seconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
        httpRequestsInFlight.dec({ method });
        httpRequestsTotal.inc({ method, route, status });
        httpRequestDuration.observe({ method, route }, seconds);
        if (Number(status) >= 500) {
          promotionErrors.inc({ operation: route });
        }
      }),
    );
  }
}
