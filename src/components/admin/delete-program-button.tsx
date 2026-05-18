"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteRewardProgram } from "@/lib/actions/catalog";

interface DeleteProgramButtonProps {
  programId: string;
}

export function DeleteProgramButton({ programId }: DeleteProgramButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this reward program? This may fail if there are cards linked to it.")) return;
    
    setLoading(true);
    try {
      await deleteRewardProgram(programId);
    } catch (error) {
      console.error(error);
      alert("Failed to delete program. Ensure no cards are linked to it first.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      size="sm" 
      variant="ghost" 
      className="text-red-600 hover:text-red-700 hover:bg-red-50"
      onClick={handleDelete}
      disabled={loading}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}
