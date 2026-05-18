"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteTransferBonus } from "@/lib/actions/catalog";

interface DeleteTransferBonusButtonProps {
  bonusId: string;
}

export function DeleteTransferBonusButton({ bonusId }: DeleteTransferBonusButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this bonus?")) return;
    
    setLoading(true);
    try {
      await deleteTransferBonus(bonusId);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      className="text-blue-700 hover:bg-blue-100"
      onClick={handleDelete}
      disabled={loading}
    >
      <Trash2 className="w-4 h-4" />
    </Button>
  );
}
