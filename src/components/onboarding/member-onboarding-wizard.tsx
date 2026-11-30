"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  CreditCard,
  Banknote,
  Dumbbell,
  Loader2,
  Radio,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { onboardMemberAction } from "@/app/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import type { PaymentMethod, Plan, Profile } from "@/types/database";

interface MemberOnboardingWizardProps {
  plans: Plan[];
  trainers: Array<Pick<Profile, "id" | "full_name" | "email">>;
  onSuccess?: () => void;
}

export function MemberOnboardingWizard({
  plans,
  trainers,
  onSuccess,
}: MemberOnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tempPassword, setTempPassword] = useState("Demo@1234");

  // Step 2
  const [wantsTrainer, setWantsTrainer] = useState<boolean>(false);

  // Step 3
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>("auto");

  // Step 4
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [submitting, setSubmitting] = useState(false);

  // Step 5
  const [result, setResult] = useState<{
    serialNumber: string;
    planName: string;
    planPrice: number;
    durationDays: number;
    trainerName: string | null;
    email: string;
    tempPassword: string;
  } | null>(null);

  const filteredPlans = plans.filter(
    (p) => p.is_active && p.includes_trainer === wantsTrainer
  );
  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  function validateStep1() {
    if (!fullName.trim() || !email.trim() || !address.trim() || !phone.trim()) {
      toast.error("Please fill in all required personal details.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return false;
    }
    if (!sameAsPhone && !whatsapp.trim()) {
      toast.error("Please enter a WhatsApp number or check 'Same as phone'.");
      return false;
    }
    if (tempPassword.length < 6) {
      toast.error("Temporary password must be at least 6 characters.");
      return false;
    }
    return true;
  }

  async function handlePayAndComplete() {
    if (!selectedPlanId) {
      toast.error("Please select a plan first.");
      return;
    }

    setSubmitting(true);
    const res = await onboardMemberAction({
      fullName,
      email,
      address,
      phone,
      whatsapp: sameAsPhone ? phone : whatsapp,
      instagram,
      tempPassword,
      wantsTrainer,
      planId: selectedPlanId,
      trainerId: wantsTrainer ? selectedTrainerId : null,
      paymentMethod,
    });
    setSubmitting(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    setResult({
      serialNumber: res.serialNumber!,
      planName: res.planName!,
      planPrice: res.planPrice!,
      durationDays: res.durationDays!,
      trainerName: res.trainerName ?? null,
      email: res.email!,
      tempPassword: res.tempPassword!,
    });
    setStep(5);
    toast.success("Payment succeeded & member onboarded!");
    onSuccess?.();
  }

  function resetWizard() {
    setStep(1);
    setFullName("");
    setEmail("");
    setAddress("");
    setPhone("");
    setWhatsapp("");
    setInstagram("");
    setWantsTrainer(false);
    setSelectedPlanId("");
    setSelectedTrainerId("auto");
    setResult(null);
  }

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>Member Onboarding Wizard</CardTitle>
            <CardDescription>
              Step {step} of 5 —{" "}
              {step === 1
                ? "Personal details"
                : step === 2
                ? "Personal trainer preference"
                : step === 3
                ? "Select membership plan"
                : step === 4
                ? "Payment method"
                : "Confirmation & NFC serial"}
            </CardDescription>
          </div>
          <Badge variant="outline">Step {step}/5</Badge>
        </div>
        {/* Progress bar */}
        <div className="grid grid-cols-5 gap-1.5 pt-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? "bg-primary" : "bg-secondary"
              }`}
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="m-name">Full Name *</Label>
                <Input
                  id="m-name"
                  placeholder="Jordan Rivera"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-email">Email *</Label>
                <Input
                  id="m-email"
                  type="email"
                  placeholder="jordan@gymos.demo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="m-address">Address *</Label>
              <Input
                id="m-address"
                placeholder="456 Barbell Ave"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="m-phone">Phone Number *</Label>
                <Input
                  id="m-phone"
                  placeholder="+1-555-0399"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="m-wa">WhatsApp Number *</Label>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsPhone}
                      onChange={(e) => setSameAsPhone(e.target.checked)}
                      className="accent-lime-400"
                    />
                    Same as phone
                  </label>
                </div>
                <Input
                  id="m-wa"
                  placeholder="+1-555-0399"
                  disabled={sameAsPhone}
                  value={sameAsPhone ? phone : whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="m-ig">Instagram Handle (Optional)</Label>
                <Input
                  id="m-ig"
                  placeholder="@jordan_lifts"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-pass">Temporary Password *</Label>
                <Input
                  id="m-pass"
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <h3 className="text-lg font-semibold">
                Does the member want a personal trainer?
              </h3>
              <p className="text-sm text-muted-foreground">
                This determines which membership plans are available.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setWantsTrainer(true);
                  setSelectedPlanId("");
                }}
                className={`rounded-xl border p-6 text-left transition-all cursor-pointer ${
                  wantsTrainer
                    ? "border-primary bg-primary/10"
                    : "border-border hover:bg-secondary/50"
                }`}
              >
                <UserCheck className="h-7 w-7 text-primary mb-3" />
                <p className="font-semibold text-base">Yes, include a trainer</p>
                <p className="text-xs text-muted-foreground mt-1">
                  1-on-1 coaching, tailored programming, and progress tracking.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setWantsTrainer(false);
                  setSelectedPlanId("");
                }}
                className={`rounded-xl border p-6 text-left transition-all cursor-pointer ${
                  !wantsTrainer
                    ? "border-primary bg-primary/10"
                    : "border-border hover:bg-secondary/50"
                }`}
              >
                <UserX className="h-7 w-7 text-muted-foreground mb-3" />
                <p className="font-semibold text-base">No, self-guided access</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Full open-gym floor access without personal coaching.
                </p>
              </button>
            </div>

            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button type="button" onClick={() => setStep(3)}>
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            {filteredPlans.length === 0 ? (
              <div className="rounded-xl border border-border p-6 text-center text-sm text-muted-foreground">
                No active plans found for this option. Ask a Super Admin to create one.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredPlans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`rounded-xl border p-5 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedPlanId === plan.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-secondary/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{plan.name}</span>
                        <Badge variant={plan.includes_trainer ? "default" : "secondary"}>
                          {plan.duration_days}d
                        </Badge>
                      </div>
                      <p className="text-2xl font-bold mt-2">
                        {formatCurrency(Number(plan.price))}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {plan.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {wantsTrainer && (
              <div className="space-y-2 pt-2 border-t border-border/60">
                <Label htmlFor="trainer-select">Assign Trainer</Label>
                <Select
                  id="trainer-select"
                  value={selectedTrainerId}
                  onChange={(e) => setSelectedTrainerId(e.target.value)}
                >
                  <option value="auto">
                    Auto-assign (trainer with fewest active students)
                  </option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name} ({t.email})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (!selectedPlanId) {
                    toast.error("Please select a membership plan.");
                    return;
                  }
                  setStep(4);
                }}
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 4 && selectedPlan && (
          <div className="space-y-5">
            <div className="rounded-xl border border-border bg-background/60 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Selected Plan</p>
                <p className="font-semibold text-base">{selectedPlan.name}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedPlan.duration_days} days •{" "}
                  {wantsTrainer ? "Includes Personal Trainer" : "Open Gym"}
                </p>
              </div>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(Number(selectedPlan.price))}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Payment Method</Label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer flex items-center gap-3 ${
                    paymentMethod === "card"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-secondary/50"
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-semibold text-sm">Card</p>
                    <p className="text-xs text-muted-foreground">Simulated terminal</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer flex items-center gap-3 ${
                    paymentMethod === "cash"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-secondary/50"
                  }`}
                >
                  <Banknote className="h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-sm">Cash</p>
                    <p className="text-xs text-muted-foreground">Front-desk cash</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(3)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button
                type="button"
                onClick={handlePayAndComplete}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Pay {formatCurrency(Number(selectedPlan.price))} &amp; Complete
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 5 && result && (
          <div className="space-y-5 text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold">Member Onboarded!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {fullName} is active on{" "}
                <span className="text-foreground font-medium">{result.planName}</span>.
              </p>
            </div>

            <div className="rounded-xl border border-primary/40 bg-primary/5 p-5 space-y-2">
              <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-primary font-semibold">
                <Radio className="h-4 w-4" />
                Assigned NFC Serial
              </div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-mono font-bold tracking-wider">
                  {result.serialNumber}
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(result.serialNumber);
                    toast.success("NFC serial copied");
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4 text-sm text-left grid gap-2 sm:grid-cols-2">
              <div>
                <span className="text-muted-foreground">Plan:</span>{" "}
                <span className="font-medium">{result.planName}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Amount Paid:</span>{" "}
                <span className="font-medium">{formatCurrency(result.planPrice)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Trainer:</span>{" "}
                <span className="font-medium">
                  {result.trainerName ?? "None (Open Gym)"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Credentials:</span>{" "}
                <span className="font-mono text-xs">
                  {result.email} / {result.tempPassword}
                </span>
              </div>
            </div>

            <Button type="button" variant="outline" onClick={resetWizard}>
              <Dumbbell className="h-4 w-4" />
              Onboard Another Member
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
