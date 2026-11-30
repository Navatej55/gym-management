"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Dumbbell,
  Loader2,
  LogIn,
  LogOut,
  Radio,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { tapNfcAction, type KioskNfcOption, type TapResult } from "@/app/actions/nfc";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatTime } from "@/lib/utils";

interface NfcSimulatorKioskProps {
  cards: KioskNfcOption[];
  backHref: string;
  backLabel: string;
}

export function NfcSimulatorKiosk({
  cards,
  backHref,
  backLabel,
}: NfcSimulatorKioskProps) {
  const [serialInput, setSerialInput] = useState(
    cards[0]?.serial_number ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<TapResult | null>(null);
  const [history, setHistory] = useState<TapResult[]>([]);

  async function handleTap(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await tapNfcAction(serialInput);
    setLoading(false);
    setLastResult(res);

    if (res.status === "denied") {
      toast.error(res.message);
    } else {
      const timeStr = formatTime(res.timestamp);
      toast.success(
        `${res.personName} (${res.role}) — Checked ${res.status.toUpperCase()} at ${timeStr}`
      );
      setHistory((prev) => [res, ...prev].slice(0, 6));
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                GymOS NFC Kiosk
              </h1>
              <p className="text-xs text-muted-foreground">
                Simulated front-desk turnstile scanner
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href={backHref}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" />
                {backLabel}
              </Button>
            </Link>
          </div>
        </div>

        <Card className="border-border/80 bg-card shadow-2xl">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/40 bg-primary/10 text-primary">
              <Radio className="h-8 w-8 animate-pulse" />
            </div>
            <CardTitle className="text-2xl">Tap NFC Pass</CardTitle>
            <CardDescription>
              Select a seeded pass or type any NFC serial number to simulate a tap.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <form onSubmit={handleTap} className="space-y-4">
              {cards.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="nfc-dropdown">Quick Select Pass</Label>
                  <Select
                    id="nfc-dropdown"
                    value={
                      cards.some((c) => c.serial_number === serialInput)
                        ? serialInput
                        : ""
                    }
                    onChange={(e) => {
                      if (e.target.value) setSerialInput(e.target.value);
                    }}
                  >
                    <option value="">-- Custom serial --</option>
                    {cards.map((c) => (
                      <option key={c.serial_number} value={c.serial_number}>
                        {c.full_name} ({c.role}) — {c.serial_number} [
                        {c.status.toUpperCase()}]
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="nfc-serial">NFC Serial Number</Label>
                <Input
                  id="nfc-serial"
                  placeholder="NFC-8F3A21C9"
                  value={serialInput}
                  onChange={(e) => setSerialInput(e.target.value)}
                  className="font-mono text-base h-12 uppercase"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full h-14 text-base font-bold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Radio className="h-5 w-5" />
                    Tap Card
                  </>
                )}
              </Button>
            </form>

            {lastResult && (
              <div
                className={`rounded-xl border p-5 transition-all ${
                  lastResult.status === "denied"
                    ? "border-red-500/40 bg-red-500/10"
                    : "border-emerald-500/40 bg-emerald-500/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  {lastResult.status === "denied" ? (
                    <ShieldAlert className="h-6 w-6 text-red-400 shrink-0 mt-0.5" />
                  ) : lastResult.status === "in" ? (
                    <LogIn className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <LogOut className="h-6 w-6 text-sky-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-bold text-base ${
                          lastResult.status === "denied"
                            ? "text-red-400"
                            : "text-emerald-400"
                        }`}
                      >
                        {lastResult.status === "denied"
                          ? "ACCESS DENIED"
                          : lastResult.status === "in"
                          ? "CHECKED IN"
                          : "CHECKED OUT"}
                      </span>
                      {lastResult.role && (
                        <Badge variant="outline" className="capitalize">
                          {lastResult.role.replace("_", " ")}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-foreground">
                      {lastResult.personName
                        ? `${lastResult.personName} — ${lastResult.message}`
                        : lastResult.message}
                    </p>
                    {lastResult.timestamp && (
                      <p className="text-xs font-mono text-muted-foreground">
                        {formatTime(lastResult.timestamp)} •{" "}
                        {lastResult.serialNumber}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {history.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">
                Recent Kiosk Events
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {history.map((item, idx) => (
                <div
                  key={`${item.serialNumber}-${idx}`}
                  className="flex items-center justify-between rounded-lg border border-border/60 bg-background/50 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="font-medium">{item.personName}</span>
                    <Badge variant="secondary" className="text-[11px]">
                      {item.role}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={item.status === "in" ? "success" : "outline"}
                    >
                      {item.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground">
                      {formatTime(item.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
