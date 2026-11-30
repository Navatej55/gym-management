"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  DollarSign,
  Radio,
  ShieldAlert,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface AdminOverviewProps {
  kpis: {
    totalMembers: number;
    activeNfc: number;
    suspendedNfc: number;
    totalTrainers: number;
    totalManagers: number;
    todayCheckins: number;
    totalRevenue: number;
  };
  revenueByPlan: Array<{ name: string; revenue: number }>;
  signupsOverTime: Array<{ date: string; signups: number }>;
}

export function AdminOverviewClient({
  kpis,
  revenueByPlan,
  signupsOverTime,
}: AdminOverviewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Super Admin Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Gym-wide metrics, NFC health, revenue breakdown, and member growth.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              Members
              <Users className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl">{kpis.totalMembers}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              Active NFC
              <Radio className="h-4 w-4 text-emerald-400" />
            </CardDescription>
            <CardTitle className="text-2xl text-emerald-400">
              {kpis.activeNfc}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              Suspended NFC
              <ShieldAlert className="h-4 w-4 text-red-400" />
            </CardDescription>
            <CardTitle className="text-2xl text-red-400">
              {kpis.suspendedNfc}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              Trainers / Mgrs
              <UserCog className="h-4 w-4 text-sky-400" />
            </CardDescription>
            <CardTitle className="text-2xl">
              {kpis.totalTrainers} / {kpis.totalManagers}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              Today&apos;s Check-ins
              <Activity className="h-4 w-4 text-amber-400" />
            </CardDescription>
            <CardTitle className="text-2xl">{kpis.todayCheckins}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              Total Revenue
              <DollarSign className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl text-primary">
              {formatCurrency(kpis.totalRevenue)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              Revenue by Plan
            </CardTitle>
            <CardDescription>
              Cumulative payment volume grouped by membership plan
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {revenueByPlan.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                No payment data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByPlan}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis
                    dataKey="name"
                    stroke="#a1a1aa"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#a1a1aa"
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111114",
                      border: "1px solid #27272a",
                      borderRadius: "0.75rem",
                      color: "#fafafa",
                    }}
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="revenue" fill="#a3e635" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-emerald-400" />
              New Signups Over Time
            </CardTitle>
            <CardDescription>
              Cumulative member registrations over the past 30 days
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {signupsOverTime.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                No signup data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={signupsOverTime}>
                  <defs>
                    <linearGradient id="signupFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis
                    dataKey="date"
                    stroke="#a1a1aa"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#a1a1aa"
                    fontSize={12}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111114",
                      border: "1px solid #27272a",
                      borderRadius: "0.75rem",
                      color: "#fafafa",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="signups"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#signupFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
