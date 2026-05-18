"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { createCreditCard } from "@/lib/actions/catalog";

interface AddCardDialogProps {
  programs: { id: string; name: string }[];
}

export function AddCardDialog({ programs }: AddCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [bank, setBank] = useState("");
  const [annualFee, setAnnualFee] = useState("0");
  const [programId, setProgramId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programId) return;
    
    setLoading(true);
    try {
      await createCreditCard({
        name,
        bank,
        annualFee: parseFloat(annualFee),
        rewardProgramId: programId,
      });
      setOpen(false);
      setName("");
      setBank("");
      setAnnualFee("0");
      setProgramId("");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4 mr-2" />
        Add Card
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Add Credit Card</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Add a new card to the master catalog.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="card-name" className="dark:text-zinc-400">Card Name</Label>
            <Input 
              id="card-name" 
              placeholder="e.g. Platinum Card" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank" className="dark:text-zinc-400">Bank</Label>
            <Input 
              id="bank" 
              placeholder="e.g. American Express" 
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="program" className="dark:text-zinc-400">Reward Program</Label>
            <select 
              id="program"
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
          <div className="space-y-2">
            <Label htmlFor="fee" className="dark:text-zinc-400">Annual Fee ($)</Label>
            <Input 
              id="fee" 
              type="number" 
              value={annualFee}
              onChange={(e) => setAnnualFee(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading || !programId}>
              {loading ? "Adding..." : "Add Card"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
