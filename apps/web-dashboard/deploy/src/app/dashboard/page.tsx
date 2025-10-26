'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { routesApi, driversApi } from '@/lib/api';
import { connectSocket, subscribeToRoutes, onRouteUpdate } from '@/lib/socket';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, MapPin, Users, Truck, AlertTriangle } from 'lucide-react';

/**
 * Establish dashboard page to support real-time operations monitoring.
 * Best for: Owner/dispatcher visibility into route status, driver performance, and rescue operations.
 */
export default function DashboardPage() {
  const today = new Date().toISOString().split('T')[0];

  // Fetch dashboard summary
  const { data: dashboard, isLoading, refetch } = useQuery({
    queryKey: ['dashboard', today],
    queryFn: () => routesApi.getDashboard(today).then((res) => res.data),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch routes needing rescue
  const { data: rescueRoutes } = useQuery({
    queryKey: ['rescue-needed'],
    queryFn: () => routesApi.getNeedingRescue().then((res) => res.data),
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  // Fetch driver stats
  const { data: driverStats } = useQuery({
    queryKey: ['driver-stats'],
    queryFn: () => driversApi.getStats().then((res) => res.data),
  });

  // Connect to WebSocket for real-time updates
  useEffect(() => {
    connectSocket();
    subscribeToRoutes(today);

    const unsubscribe = onRouteUpdate(() => {
      // Refetch data when route updates
      refetch();
    });

    return () => {
      unsubscribe();
    };
  }, [today, refetch]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">DSP Command Central</h1>
          <p className="text-muted-foreground">
            Real-time operations dashboard for {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Routes</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboard?.byStatus.COMPLETED || 0} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Drivers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{driverStats?.totalDrivers || 0}</div>
            <p className="text-xs text-muted-foreground">
              {driverStats?.topPerformers || 0} top performers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboard?.completionRate ? Math.round(dashboard.completionRate * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average across all routes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Rescue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {dashboard?.needingRescue || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              6+ stops behind schedule
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Route Status by Color */}
      <Card>
        <CardHeader>
          <CardTitle>Route Status Overview</CardTitle>
          <CardDescription>
            Real-time color-coded route status - updates automatically
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center space-x-4 rounded-lg border p-4 bg-green-50 dark:bg-green-950">
              <div className="h-12 w-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-xl">
                {dashboard?.byColor.GREEN || 0}
              </div>
              <div>
                <p className="text-sm font-medium">Green Routes</p>
                <p className="text-xs text-muted-foreground">On schedule</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 rounded-lg border p-4 bg-yellow-50 dark:bg-yellow-950">
              <div className="h-12 w-12 rounded-full bg-yellow-500 flex items-center justify-center text-black font-bold text-xl">
                {dashboard?.byColor.YELLOW || 0}
              </div>
              <div>
                <p className="text-sm font-medium">Yellow Routes</p>
                <p className="text-xs text-muted-foreground">3-5 stops behind</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 rounded-lg border p-4 bg-red-50 dark:bg-red-950">
              <div className="h-12 w-12 rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-xl">
                {dashboard?.byColor.RED || 0}
              </div>
              <div>
                <p className="text-sm font-medium">Red Routes</p>
                <p className="text-xs text-muted-foreground">6+ stops behind</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Routes Needing Rescue */}
      {rescueRoutes && rescueRoutes.length > 0 && (
        <Card className="border-red-500">
          <CardHeader>
            <CardTitle className="text-red-500">Urgent: Routes Needing Rescue</CardTitle>
            <CardDescription>
              These routes are significantly behind schedule and may require intervention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rescueRoutes.map((route: any) => (
                <div
                  key={route.id}
                  className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 dark:bg-red-950 p-4"
                >
                  <div>
                    <p className="font-medium">{route.routeCode}</p>
                    <p className="text-sm text-muted-foreground">
                      Driver: {route.driver.name} ({route.driver.employeeId})
                    </p>
                    <p className="text-sm">
                      <Badge variant="destructive">
                        {route.behindSchedule} stops behind
                      </Badge>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{route.area}</p>
                    <p className="text-xs text-muted-foreground">
                      {route.completedStops} / {route.totalStops} stops
                    </p>
                    <Button size="sm" className="mt-2">
                      Assign Rescue
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Demo Mode Indicator */}
      {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
        <Card className="border-blue-500">
          <CardHeader>
            <CardTitle className="text-blue-500">🎭 Demo Mode Active</CardTitle>
            <CardDescription>
              Using Sacramento dummy data. Set NEXT_PUBLIC_DEMO_MODE=false for production Cortex/ADP integration.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
