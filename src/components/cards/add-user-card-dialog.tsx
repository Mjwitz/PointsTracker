"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { addUserCard } from "@/lib/actions/catalog";

interface AddUserCardDialogProps {
  userId: string;
  availableCards: any[];
}

export function AddUserCardDialog({ userId, availableCards }: AddUserCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [cardId, setCardId] = useState("");
  const [openedDate, setOpenedDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardId) return;

    setLoading(true);
    try {
      await addUserCard(userId, cardId, new Date(openedDate));
      setOpen(false);
      setCardId("");
      setOpenedDate(new Date().toISOString().split("T")[0]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4 mr-2" />
        Add Card to Wallet
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 text-left border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Add Card to Your Wallet</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Select a card from the catalog to start tracking its benefits.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="user-card-select" className="dark:text-zinc-400">Select Card</Label>
            <select 
              id="user-card-select"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900"
              value={cardId}
              onChange={(e) => setCardId(e.target.value)}
              required
            >
              <option value="">Select a card</option>
              {availableCards.map((c) => (
                <option key={c.id} value={c.id}>{c.bank} {c.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="opened-date" className="dark:text-zinc-400">Date Obtained</Label>
            <input 
              id="opened-date"
              type="date"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900"
              value={openedDate}
              onChange={(e) => setOpenedDate(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="dark:text-gray-400 dark:hover:text-gray-100">Cancel</Button>
            <Button type="submit" disabled={loading || !cardId} className="bg-blue-600 hover:bg-blue-700 font-bold">
              {loading ? "Adding..." : "Add to Wallet"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
