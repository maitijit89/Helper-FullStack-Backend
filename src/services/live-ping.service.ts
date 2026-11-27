import axios from 'axios';
import { env } from '../config/env';
import { logger } from '../config/logger';

export interface PingHistoryEntry {
  timestamp: string;
  latencyMs: number;
  status: 'SUCCESS' | 'FAILED';
  statusCode?: number;
  error?: string;
  url: string;
  type?: 'SELF' | 'ECOSYSTEM' | 'EXTERNAL';
}

export interface LivePingStats {
  totalPingsSent: number;
  successfulPings: number;
  failedPings: number;
  consecutiveFailures: number;
  lastPingAt: string | null;
  lastPingLatencyMs: number | null;
  lastPingStatus: 'SUCCESS' | 'FAILED' | 'IDLE';
  lastFailureReason: string | null;
  history: PingHistoryEntry[];
}

export interface EcosystemPingResult {
  timestamp: string;
  totalProbed: number;
  totalConnected: number;
  allHealthy: boolean;
  services: {
    backend1_main: {
      status: string;
      port: number;
      latencyMs: number;
      uptimeSeconds: number;
    };
    backend2_telemetry: {
      status: string;
      url: string;
      latencyMs?: number;
      error?: string;
    };
    backend3_partner: {
      status: string;
      url: string;
      latencyMs?: number;
      error?: string;
    };
    backend4_admin: {
      status: string;
      url: string;
      latencyMs?: number;
      error?: string;
    };
  };
}

export class LivePingService {
  private isRunning: boolean = false;
  private pingTimer: NodeJS.Timeout | null = null;
  private warmupTimer: NodeJS.Timeout | null = null;
  private retryTimer: NodeJS.Timeout | null = null;

  private stats: LivePingStats = {
    totalPingsSent: 0,
    successfulPings: 0,
    failedPings: 0,
    consecutiveFailures: 0,
    lastPingAt: null,
    lastPingLatencyMs: null,
    lastPingStatus: 'IDLE',
    lastFailureReason: null,
    history: [],
  };

  /**
   * Determine the most suitable target URL for self-ping:
   * 1. Explicit LIVE_PING_URL from environment
   * 2. RENDER_EXTERNAL_URL (auto-injected by Render, e.g. https://my-app.onrender.com)
   * 3. Localhost fallback http://127.0.0.1:PORT/api/v1/ping
   */
  public getTargetUrl(): string {
    if (env.LIVE_PING_URL && env.LIVE_PING_URL.trim().length > 0) {
      return env.LIVE_PING_URL.trim();
    }

    if (env.RENDER_EXTERNAL_URL && env.RENDER_EXTERNAL_URL.trim().length > 0) {
      const cleanUrl = env.RENDER_EXTERNAL_URL.trim().replace(/\/+$/, '');
      return `${cleanUrl}${env.API_V1_STR}/ping`;
    }

    const host = env.HOST === '0.0.0.0' ? '127.0.0.1' : env.HOST;
    return `http://${host}:${env.PORT}${env.API_V1_STR}/ping`;
  }

  /**
   * Execute an active self-ping request to keep the service warm and record telemetry
   */
  public async pingSelf(): Promise<{
    success: boolean;
    url: string;
    latencyMs: number;
    statusCode?: number;
    error?: string;
  }> {
    const targetUrl = this.getTargetUrl();
    const startTime = Date.now();
    this.stats.totalPingsSent++;

    try {
      const response = await axios.get(targetUrl, {
        timeout: 12000,
        validateStatus: () => true, // accept any HTTP status code to measure latency
        headers: {
          'User-Agent': 'HelpingServices-LivePing/1.0 (Render Keep-Alive Hub)',
          'x-live-ping': 'true',
        },
      });

      const latencyMs = Date.now() - startTime;
      const isSuccess = response.status >= 200 && response.status < 400;

      if (isSuccess) {
        this.stats.successfulPings++;
        this.stats.consecutiveFailures = 0;
        this.stats.lastPingStatus = 'SUCCESS';
        this.stats.lastFailureReason = null;
        this.stats.lastPingAt = new Date().toISOString();
        this.stats.lastPingLatencyMs = latencyMs;

        logger.info(
          `[LIVE-PING] Self-ping SUCCESS -> ${targetUrl} [${response.status}] in ${latencyMs}ms (Render Keep-Alive Active)`
        );
      } else {
        this.stats.failedPings++;
        this.stats.consecutiveFailures++;
        this.stats.lastPingStatus = 'FAILED';
        this.stats.lastFailureReason = `HTTP ${response.status}: ${response.statusText || 'Unexpected status'}`;
        this.stats.lastPingAt = new Date().toISOString();
        this.stats.lastPingLatencyMs = latencyMs;

        logger.warn(
          `[LIVE-PING] Self-ping returned non-2xx -> ${targetUrl} [${response.status}] in ${latencyMs}ms`
        );
        this.scheduleRetry();
      }

      const entry: PingHistoryEntry = {
        timestamp: new Date().toISOString(),
        latencyMs,
        status: isSuccess ? 'SUCCESS' : 'FAILED',
        statusCode: response.status,
        url: targetUrl,
        type: 'SELF',
      };
      this.recordHistory(entry);

      return {
        success: isSuccess,
        url: targetUrl,
        latencyMs,
        statusCode: response.status,
      };
    } catch (err: any) {
      const latencyMs = Date.now() - startTime;
      const errorMsg = err.message || 'Unknown network error during self-ping';

      this.stats.failedPings++;
      this.stats.consecutiveFailures++;
      this.stats.lastPingStatus = 'FAILED';
      this.stats.lastFailureReason = errorMsg;
      this.stats.lastPingAt = new Date().toISOString();
      this.stats.lastPingLatencyMs = latencyMs;

      logger.warn(`[LIVE-PING] Self-ping FAILED -> ${targetUrl} (${errorMsg}) after ${latencyMs}ms`);
      this.scheduleRetry();

      const entry: PingHistoryEntry = {
        timestamp: new Date().toISOString(),
        latencyMs,
        status: 'FAILED',
        error: errorMsg,
        url: targetUrl,
        type: 'SELF',
      };
      this.recordHistory(entry);

      return {
        success: false,
        url: targetUrl,
        latencyMs,
        error: errorMsg,
      };
    }
  }

  /**
   * Concurrently ping all 3 external sub-backends to keep the entire Render cluster awake
   */
  public async pingEcosystem(): Promise<EcosystemPingResult> {
    const targets = [
      {
        key: 'backend2_telemetry' as const,
        url: env.TELEMETRY_SUB_BACKEND_URL.replace(/\/+$/, ''),
        probePath: '/ping',
      },
      {
        key: 'backend3_partner' as const,
        url: env.PARTNER_SUB_BACKEND_URL.replace(/\/+$/, ''),
        probePath: '/api/v1/health/ping',
      },
      {
        key: 'backend4_admin' as const,
        url: env.ADMIN_SUB_BACKEND_URL.replace(/\/+$/, ''),
        probePath: '/api/v1/health/ping',
      },
    ];

    const ecosystemResult: EcosystemPingResult = {
      timestamp: new Date().toISOString(),
      totalProbed: 4,
      totalConnected: 1,
      allHealthy: false,
      services: {
        backend1_main: {
          status: 'online',
          port: env.PORT,
          latencyMs: 0,
          uptimeSeconds: Math.floor(process.uptime()),
        },
        backend2_telemetry: {
          status: 'probing',
          url: env.TELEMETRY_SUB_BACKEND_URL,
        },
        backend3_partner: {
          status: 'probing',
          url: env.PARTNER_SUB_BACKEND_URL,
        },
        backend4_admin: {
          status: 'probing',
          url: env.ADMIN_SUB_BACKEND_URL,
        },
      },
    };

    await Promise.all(
      targets.map(async (target) => {
        const start = Date.now();
        const probeUrl = `${target.url}${target.probePath}`;
        try {
          const res = await axios.get(probeUrl, {
            timeout: 8000,
            validateStatus: () => true,
            headers: {
              'User-Agent': 'HelpingServices-LivePing/1.0 (Cluster Keep-Alive Hub)',
              'x-cluster-ping': 'true',
            },
          });

          const latencyMs = Date.now() - start;
          const isHealthy = res.status >= 200 && res.status < 400;

          if (isHealthy) {
            ecosystemResult.totalConnected++;
            ecosystemResult.services[target.key] = {
              status: 'connected',
              url: target.url,
              latencyMs,
            };
          } else {
            ecosystemResult.services[target.key] = {
              status: 'degraded',
              url: target.url,
              latencyMs,
              error: `HTTP ${res.status}`,
            };
          }

          this.recordHistory({
            timestamp: new Date().toISOString(),
            latencyMs,
            status: isHealthy ? 'SUCCESS' : 'FAILED',
            statusCode: res.status,
            url: probeUrl,
            type: 'ECOSYSTEM',
          });
        } catch (err: any) {
          ecosystemResult.services[target.key] = {
            status: 'offline',
            url: target.url,
            latencyMs: Date.now() - start,
            error: err.code === 'ECONNREFUSED' ? 'Service offline or sleeping' : err.message,
          };

          this.recordHistory({
            timestamp: new Date().toISOString(),
            latencyMs: Date.now() - start,
            status: 'FAILED',
            error: err.message,
            url: probeUrl,
            type: 'ECOSYSTEM',
          });
        }
      })
    );

    ecosystemResult.allHealthy = ecosystemResult.totalConnected === ecosystemResult.totalProbed;
    return ecosystemResult;
  }

  /**
   * Schedule accelerated retry in 30 seconds if failure occurs
   */
  private scheduleRetry(): void {
    if (!this.isRunning || this.stats.consecutiveFailures >= 5) return;
    if (this.retryTimer) clearTimeout(this.retryTimer);

    this.retryTimer = setTimeout(async () => {
      logger.info(
        `[LIVE-PING] Executing fast retry after failure (attempt ${this.stats.consecutiveFailures})...`
      );
      await this.pingSelf();
    }, 30000);

    if (this.retryTimer.unref) {
      this.retryTimer.unref();
    }
  }

  /**
   * Keep a rolling window of recent ping entries (max 50)
   */
  private recordHistory(entry: PingHistoryEntry): void {
    this.stats.history.unshift(entry);
    if (this.stats.history.length > 50) {
      this.stats.history.pop();
    }
  }

  /**
   * Start the Live Ping background worker
   */
  public startLivePingWorker(): void {
    if (!env.LIVE_PING_ENABLED || process.env.NODE_ENV === 'test') {
      logger.info('[LIVE-PING] Live Ping keep-alive worker is disabled (test or LIVE_PING_ENABLED=false)');
      return;
    }

    if (this.isRunning) {
      logger.info('[LIVE-PING] Live Ping worker is already running');
      return;
    }

    this.isRunning = true;
    const intervalMinutes = Math.max(1, env.LIVE_PING_INTERVAL_MINUTES);
    const intervalMs = intervalMinutes * 60 * 1000;
    const targetUrl = this.getTargetUrl();

    logger.info(
      `[LIVE-PING] Initialized Render Anti-Sleep Keep-Alive Engine -> Target: ${targetUrl} (cadence: ${intervalMinutes} min)`
    );

    // Warm-up ping 15 seconds after server startup
    this.warmupTimer = setTimeout(async () => {
      logger.info('[LIVE-PING] Firing post-boot warm-up heartbeat probe & ecosystem sweep...');
      await this.pingSelf();
      await this.pingEcosystem();
    }, 15000);

    if (this.warmupTimer.unref) {
      this.warmupTimer.unref();
    }

    // Recurring keep-alive timer
    this.pingTimer = setInterval(async () => {
      logger.info('[LIVE-PING] Scheduled cycle: keeping Render service active and sweeping sub-backends...');
      await this.pingSelf();
      await this.pingEcosystem();
    }, intervalMs);

    if (this.pingTimer.unref) {
      this.pingTimer.unref();
    }
  }

  /**
   * Stop background timers gracefully
   */
  public stopLivePingWorker(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.warmupTimer) {
      clearTimeout(this.warmupTimer);
      this.warmupTimer = null;
    }
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.isRunning = false;
    logger.info('[LIVE-PING] Live Ping keep-alive worker stopped cleanly');
  }

  /**
   * Get raw ping statistics
   */
  public getLivePingStats(): LivePingStats {
    return { ...this.stats };
  }

  /**
   * Comprehensive live telemetry diagnostics for production monitoring
   */
  public getTelemetry(): {
    workerRunning: boolean;
    targetUrl: string;
    intervalMinutes: number;
    renderEnvironment: {
      isRender: boolean;
      externalUrl: string | null;
      serviceId: string | null;
      instanceId: string | null;
    };
    stats: {
      totalPingsSent: number;
      successfulPings: number;
      failedPings: number;
      consecutiveFailures: number;
      successRate: string;
      lastPingAt: string | null;
      lastPingLatencyMs: number | null;
      lastPingStatus: 'SUCCESS' | 'FAILED' | 'IDLE';
      lastFailureReason: string | null;
    };
    recentHistory: PingHistoryEntry[];
  } {
    const total = this.stats.totalPingsSent;
    const successes = this.stats.successfulPings;
    const successRate = total > 0 ? `${((successes / total) * 100).toFixed(1)}%` : '100.0%';

    return {
      workerRunning: this.isRunning,
      targetUrl: this.getTargetUrl(),
      intervalMinutes: env.LIVE_PING_INTERVAL_MINUTES,
      renderEnvironment: {
        isRender: env.IS_RENDER,
        externalUrl: env.RENDER_EXTERNAL_URL || null,
        serviceId: env.RENDER_SERVICE_ID || null,
        instanceId: env.RENDER_INSTANCE_ID || null,
      },
      stats: {
        totalPingsSent: this.stats.totalPingsSent,
        successfulPings: this.stats.successfulPings,
        failedPings: this.stats.failedPings,
        consecutiveFailures: this.stats.consecutiveFailures,
        successRate,
        lastPingAt: this.stats.lastPingAt,
        lastPingLatencyMs: this.stats.lastPingLatencyMs,
        lastPingStatus: this.stats.lastPingStatus,
        lastFailureReason: this.stats.lastFailureReason,
      },
      recentHistory: this.stats.history.slice(0, 15),
    };
  }
}

export const livePingService = new LivePingService();
