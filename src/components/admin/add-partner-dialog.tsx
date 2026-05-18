"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { createTransferPartner } from "@/lib/actions/catalog";

export function AddPartnerDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("AIRLINE");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createTransferPartner({
        name,
        type,
      });
      setOpen(false);
      setName("");
      setType("AIRLINE");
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
        Add Partner
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 text-left">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Add Transfer Partner</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Add a new airline or hotel loyalty program.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="partner-name" className="dark:text-zinc-400">Partner Name</Label>
            <Input 
              id="partner-name" 
              placeholder="e.g. Air Canada Aeroplan" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="partner-type" className="dark:text-zinc-400">Type</Label>
            <select 
              id="partner-type"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
            >
              <option value="AIRLINE">Airline</option>
              <option value="HOTEL">Hotel</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Partner"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
