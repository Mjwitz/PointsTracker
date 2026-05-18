"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit2 } from "lucide-react";
import { updateUserPointBalance } from "@/lib/actions/catalog";

interface UpdateBalanceDialogProps {
  userId: string;
  programId: string;
  programName: string;
  currentBalance: number;
}

export function UpdateBalanceDialog({ userId, programId, programName, currentBalance }: UpdateBalanceDialogProps) {
  const [open, setOpen] = useState(false);
  const [balance, setBalance] = useState(currentBalance.toString());
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUserPointBalance(userId, programId, parseInt(balance));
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 text-left">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Update {programName} Balance</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="balance-input">Total Points</Label>
            <Input 
              id="balance-input" 
              type="number" 
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Update Balance"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
