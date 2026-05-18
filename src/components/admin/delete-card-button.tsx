"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteCreditCard } from "@/lib/actions/catalog";

interface DeleteCardButtonProps {
  cardId: string;
}

export function DeleteCardButton({ cardId }: DeleteCardButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this credit card? This will also remove it from any user wallets.")) return;
    
    setLoading(true);
    try {
      await deleteCreditCard(cardId);
    } catch (error) {
      console.error(error);
      alert("Failed to delete card.");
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
