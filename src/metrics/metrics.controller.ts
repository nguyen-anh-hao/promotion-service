import { Controller, Get, Res } from '@nestjs/common';
import { registry } from './registry';

@Controller()
export class MetricsController {
  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Get('metrics')
  async metrics(@Res() res: any) {
    res.setHeader('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  }
}
