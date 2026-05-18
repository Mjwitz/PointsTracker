"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { createRewardProgram } from "@/lib/actions/catalog";

// Note: Using Dialog from shadcn would be better, but I'll use a simple state-based modal for now 
// since I want to ensure it works immediately.

export function AddProgramDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [valuation, setValuation] = useState("0.01");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createRewardProgram({
        name,
        pointValuation: parseFloat(valuation),
      });
      setOpen(false);
      setName("");
      setValuation("0.01");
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
        Add Program
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Add Reward Program</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Create a new loyalty or bank program.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="dark:text-zinc-400">Program Name</Label>
            <Input 
              id="name" 
              placeholder="e.g. American Express Membership Rewards" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="valuation" className="dark:text-zinc-400">Point Valuation (USD)</Label>
            <Input 
              id="valuation" 
              type="number" 
              step="0.0001" 
              value={valuation}
              onChange={(e) => setValuation(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Program"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
