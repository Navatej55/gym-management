"use client";

import { useState } from "react";
import { Edit3, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deletePlanAction, upsertPlanAction } from "@/app/actions/management";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import type { Plan } from "@/types/database";

export function PlansManagerClient({ plans }: { plans: Plan[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("49");
  const [durationDays, setDurationDays] = useState("30");
  const [description, setDescription] = useState("");
  const [includesTrainer, setIncludesTrainer] = useState(false);
  const [isActive, setIsActive] = useState(true);

  function openCreate() {
    setEditId(undefined);
    setName("");
    setPrice("49");
    setDurationDays("30");
    setDescription("");
    setIncludesTrainer(false);
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(plan: Plan) {
    setEditId(plan.id);
    setName(plan.name);
    setPrice(String(plan.price));
    setDurationDays(String(plan.duration_days));
    setDescription(plan.description ?? "");
    setIncludesTrainer(plan.includes_trainer);
    setIsActive(plan.is_active);
    setModalOpen(true);
  }

  async function handleSave() {
    if (!name.trim() || Number(price) < 0 || Number(durationDays) <= 0) {
      toast.error("Please enter valid plan details.");
      return;
    }

    setSaving(true);
    const res = await upsertPlanAction({
      id: editId,
      name,
      price: Number(price),
      duration_days: Number(durationDays),
      description,
      includes_trainer: includesTrainer,
      is_active: isActive,
    });
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(editId ? "Plan updated." : "Plan created.");
    setModalOpen(false);
  }

  async function handleDelete(planId: string) {
    const res = await deletePlanAction(planId);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Plan deleted.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Membership Plans</h1>
          <p className="text-sm text-muted-foreground">
            Create, update, and toggle self-guided or trainer-assisted plans.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Plan
        </Button>
      </div>

      {plans.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No plans created yet. Click &ldquo;New Plan&rdquo; to add one.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {plan.duration_days} days
                    </CardDescription>
                  </div>
                  <Badge variant={plan.is_active ? "success" : "destructive"}>
                    {plan.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-3xl font-bold text-primary pt-2">
                  {formatCurrency(Number(plan.price))}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {plan.description || "No description provided."}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                  <Badge variant={plan.includes_trainer ? "default" : "secondary"}>
                    {plan.includes_trainer ? "Includes Trainer" : "Open Gym"}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(plan)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(plan.id)}
                      aria-label="Delete plan"
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogHeader>
          <DialogTitle>{editId ? "Edit Plan" : "Create Plan"}</DialogTitle>
          <DialogDescription>
            Configure pricing, duration, and trainer inclusion.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Plan Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Pro Monthly"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Price (INR ₹)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Duration (Days)</Label>
              <Input
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's included in this plan..."
            />
          </div>
          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={includesTrainer}
                onChange={(e) => setIncludesTrainer(e.target.checked)}
                className="accent-lime-400"
              />
              Includes Trainer
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-lime-400"
              />
              Active
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {editId ? "Save Changes" : "Create Plan"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
