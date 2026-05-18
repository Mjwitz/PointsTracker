"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit2 } from "lucide-react";
import { updateCardBenefit } from "@/lib/actions/catalog";

interface EditBenefitDialogProps {
  benefit: {
    id: string;
    name: string;
    value: number;
    frequency: string;
    description?: string | null;
  };
}

export function EditBenefitDialog({ benefit }: EditBenefitDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(benefit.name);
  const [value, setValue] = useState(benefit.value.toString());
  const [frequency, setFrequency] = useState<string>(benefit.frequency);
  const [description, setDescription] = useState(benefit.description || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateCardBenefit(benefit.id, {
        name,
        value: parseFloat(value),
        frequency: frequency as any,
        description: description || undefined,
      });
      setOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <Edit2 className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 text-left">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 text-left border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Edit Card Benefit</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Update the details for this perk or credit.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="benefit-name" className="dark:text-zinc-400">Benefit Name</Label>
            <Input 
              id="benefit-name" 
              placeholder="e.g. Airline Fee Credit" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="benefit-value" className="dark:text-zinc-400">Value ($)</Label>
              <Input 
                id="benefit-value" 
                type="number" 
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="frequency" className="dark:text-zinc-400">Frequency</Label>
              <select 
                id="frequency"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                required
              >
                <option value="MONTHLY">Monthly</option>
                <option value="QUARTERLY">Quarterly</option>
                <option value="YEARLY">Yearly</option>
                <option value="BI_YEARLY">Bi-Yearly</option>
                <option value="EVERY_4_YEARS">Every 4 Years</option>
                <option value="ONE_TIME">One Time</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="dark:text-zinc-400">Description (Optional)</Label>
            <Input 
              id="description" 
              placeholder="e.g. For incidental fees on selected airline" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
