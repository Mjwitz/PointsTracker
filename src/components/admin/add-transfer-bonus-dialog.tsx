"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createTransferBonus } from "@/lib/actions/bonuses";

interface AddTransferBonusDialogProps {
  partnerId: string;
  programs: any[];
}

export function AddTransferBonusDialog({ partnerId, programs }: AddTransferBonusDialogProps) {
  const [open, setOpen] = useState(false);
  const [programId, setProgramId] = useState("");
  const [bonusPercentage, setBonusPercentage] = useState("0.3");
  const [expirationDate, setExpirationDate] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programId || !expirationDate) return;

    setLoading(true);
    try {
      await createTransferBonus({
        rewardProgramId: programId,
        transferPartnerId: partnerId,
        bonusPercentage: parseFloat(bonusPercentage),
        expirationDate: new Date(expirationDate),
      });
      setOpen(false);
      setProgramId("");
      setBonusPercentage("0.3");
      setExpirationDate("");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Add Bonus
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 text-left">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Add Transfer Bonus</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Add a limited-time bonus from a bank program.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="bonus-program-select" className="dark:text-zinc-400">Bank Program</Label>
            <select 
              id="bonus-program-select"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
              value={programId}
              onChange={(e) => setProgramId(e.target.value)}
              required
            >
              <option value="">Select a program</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bonus-input" className="dark:text-zinc-400">Bonus (e.g. 0.3 = 30%)</Label>
              <Input 
                id="bonus-input" 
                type="number" 
                step="0.05" 
                value={bonusPercentage}
                onChange={(e) => setBonusPercentage(e.target.value)}
                required
                className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiry-input" className="dark:text-zinc-400">Expiration Date</Label>
              <Input 
                id="expiry-input" 
                type="date" 
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                required
                className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading || !programId || !expirationDate}>
              {loading ? "Adding..." : "Add Bonus"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
