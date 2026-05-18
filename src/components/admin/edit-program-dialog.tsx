"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Edit } from "lucide-react";
import { updateRewardProgram } from "@/lib/actions/catalog";

interface EditProgramDialogProps {
  program: {
    id: string;
    name: string;
    pointValuation: number;
  };
}

export function EditProgramDialog({ program }: EditProgramDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(program.name);
  const [valuation, setValuation] = useState(program.pointValuation.toString());
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateRewardProgram(program.id, {
        name,
        pointValuation: parseFloat(valuation),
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
        <Edit className="w-4 h-4 mr-2" />
        Edit
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-950 rounded-lg shadow-lg max-w-md w-full p-6 space-y-4 text-left border dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-100">Edit Reward Program</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400">Update the details for this program.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`edit-name-${program.id}`} className="dark:text-zinc-400">Program Name</Label>
            <Input 
              id={`edit-name-${program.id}`} 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="dark:bg-zinc-900 dark:border-zinc-800 dark:text-gray-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`edit-valuation-${program.id}`} className="dark:text-zinc-400">Point Valuation (USD)</Label>
            <Input 
              id={`edit-valuation-${program.id}`} 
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
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
