"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, ArrowLeft, ArrowRight, Radio, Copy } from "lucide-react";
import { toast } from "sonner";
import { onboardStaffAction } from "@/app/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StaffOnboardingFormProps {
  defaultRole?: "manager" | "trainer";
  allowRoleSelect?: boolean;
  onSuccess?: () => void;
}

export function StaffOnboardingForm({
  defaultRole = "trainer",
  allowRoleSelect = false,
  onSuccess,
}: StaffOnboardingFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<"manager" | "trainer">(defaultRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tempPassword, setTempPassword] = useState("Demo@1234");
  const [submitting, setSubmitting] = useState(false);

  const [result, setResult] = useState<{
    serialNumber: string;
    email: string;
    tempPassword: string;
  } | null>(null);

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
    return true;
  }

  async function handleSubmit() {
    if (tempPassword.length < 6) {
      toast.error("Temporary password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    const res = await onboardStaffAction({
      role,
      fullName,
      email,
      address,
      phone,
      whatsapp: sameAsPhone ? phone : whatsapp,
      instagram,
      tempPassword,
    });
    setSubmitting(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    setResult({
      serialNumber: res.serialNumber!,
      email: res.email!,
      tempPassword: res.tempPassword!,
    });
    setStep(3);
    toast.success(`${role === "manager" ? "Manager" : "Trainer"} onboarded!`);
    onSuccess?.();
  }

  function resetForm() {
    setStep(1);
    setFullName("");
    setEmail("");
    setAddress("");
    setPhone("");
    setWhatsapp("");
    setInstagram("");
    setResult(null);
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>
              Onboard {role === "manager" ? "Manager" : "Trainer"}
            </CardTitle>
            <CardDescription>
              Step {step} of 3 —{" "}
              {step === 1
                ? "Personal details"
                : step === 2
                ? "Role & credentials"
                : "NFC provisioned"}
            </CardDescription>
          </div>
          <Badge variant="outline">Step {step}/3</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="staff-name">Full Name *</Label>
                <Input
                  id="staff-name"
                  placeholder="Alex Morgan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-email">Email *</Label>
                <Input
                  id="staff-email"
                  type="email"
                  placeholder="alex@gymos.demo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-address">Address *</Label>
              <Input
                id="staff-address"
                placeholder="123 Iron Street, Suite 4"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="staff-phone">Phone Number *</Label>
                <Input
                  id="staff-phone"
                  placeholder="+1-555-0199"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="staff-wa">WhatsApp Number *</Label>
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
                  id="staff-wa"
                  placeholder="+1-555-0199"
                  disabled={sameAsPhone}
                  value={sameAsPhone ? phone : whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-ig">Instagram Handle (Optional)</Label>
              <Input
                id="staff-ig"
                placeholder="@alex.trains"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
              />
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
          <div className="space-y-4">
            {allowRoleSelect && (
              <div className="space-y-2">
                <Label>Staff Role</Label>
                <div className="grid grid-cols-2 gap-3">
                  {(["trainer", "manager"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        role === r
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-secondary/50"
                      }`}
                    >
                      <p className="font-semibold capitalize">{r}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {r === "manager"
                          ? "Can manage trainers, members & NFC"
                          : "Can view assigned students & attendance"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="staff-pass">Temporary Password *</Label>
              <Input
                id="staff-pass"
                type="text"
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Minimum 6 characters. Share this with the new {role} to sign in.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4 text-sm space-y-1">
              <p className="font-medium text-foreground">Summary</p>
              <p className="text-muted-foreground">
                {fullName} ({email}) • {phone}
              </p>
            </div>

            <div className="flex justify-between pt-2">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button type="button" onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  "Create Account & Generate NFC"
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div className="space-y-5 text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold">Onboarding Complete</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {fullName} has been registered as a {role}.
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
              <p className="text-xs text-muted-foreground">
                Login: <span className="font-mono">{result.email}</span> /{" "}
                <span className="font-mono">{result.tempPassword}</span>
              </p>
            </div>

            <Button type="button" variant="outline" onClick={resetForm}>
              Onboard Another Staff Member
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
