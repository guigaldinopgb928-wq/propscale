import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, RefreshCw, Activity } from "lucide-react";

interface HealthStatus {
  status: string;
  timestamp: string;
  uptime: number;
  memory: {
    used: number;
    total: number;
  };
}

interface DetailedHealth extends HealthStatus {
  cpu: {
    usage: {
      user: number;
      system: number;
    };
  };
  environment: {
    nodeVersion: string;
    platform: string;
    arch: string;
  };
}

export default function ServerMonitor() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [detailedHealth, setDetailedHealth] = useState<DetailedHealth | null>(null);
  const [isHealthy, setIsHealthy] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(10000); // 10 seconds

  const checkHealth = async () => {
    try {
      const response = await fetch("/health");
      const data = await response.json();
      setHealth(data);
      setIsHealthy(response.ok);
      setLastCheck(new Date());

      // Fetch detailed health
      const detailedResponse = await fetch("/health/detailed");
      const detailedData = await detailedResponse.json();
      setDetailedHealth(detailedData);
    } catch (error) {
      console.error("Health check failed:", error);
      setIsHealthy(false);
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    checkHealth();

    if (autoRefresh) {
      const interval = setInterval(checkHealth, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours}h ${minutes}m ${secs}s`;
  };

  const memoryUsagePercent = health
    ? Math.round((health.memory.used / health.memory.total) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Server Monitor</h1>
            <p className="text-muted-foreground mt-2">
              Real-time monitoring of development server health
            </p>
          </div>
          <Button
            onClick={checkHealth}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh Now
          </Button>
        </div>

        {/* Status Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Server Status</CardTitle>
                <CardDescription>Current health status</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {isHealthy ? (
                  <Badge variant="default" className="gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Healthy
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Unhealthy
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="text-lg font-semibold text-foreground">
                  {health?.status || "Unknown"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Uptime</p>
                <p className="text-lg font-semibold text-foreground">
                  {health ? formatUptime(health.uptime) : "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Last Check</p>
                <p className="text-lg font-semibold text-foreground">
                  {lastCheck ? lastCheck.toLocaleTimeString() : "Never"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Check Interval</p>
                <p className="text-lg font-semibold text-foreground">
                  {refreshInterval / 1000}s
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Memory Usage */}
        {health && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Memory Usage
              </CardTitle>
              <CardDescription>
                Heap memory allocation and usage
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Heap Memory
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {health.memory.used} MB / {health.memory.total} MB
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${memoryUsagePercent}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {memoryUsagePercent}% used
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Detailed Information */}
        {detailedHealth && (
          <Card>
            <CardHeader>
              <CardTitle>Detailed Information</CardTitle>
              <CardDescription>System and environment details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-foreground">CPU Usage</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">User</span>
                      <span className="font-medium text-foreground">
                        {Math.round(detailedHealth.cpu.usage.user / 1000)}ms
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">System</span>
                      <span className="font-medium text-foreground">
                        {Math.round(detailedHealth.cpu.usage.system / 1000)}ms
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-foreground">Environment</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Node</span>
                      <span className="font-medium text-foreground">
                        {detailedHealth.environment.nodeVersion}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Platform</span>
                      <span className="font-medium text-foreground">
                        {detailedHealth.environment.platform}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Architecture</span>
                      <span className="font-medium text-foreground">
                        {detailedHealth.environment.arch}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Auto Refresh Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Monitoring Settings</CardTitle>
            <CardDescription>Configure automatic health checks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">
                Auto Refresh
              </label>
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  autoRefresh
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {autoRefresh ? "Enabled" : "Disabled"}
              </button>
            </div>

            {autoRefresh && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Refresh Interval: {refreshInterval / 1000}s
                </label>
                <input
                  type="range"
                  min="5000"
                  max="60000"
                  step="5000"
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>5s</span>
                  <span>60s</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
