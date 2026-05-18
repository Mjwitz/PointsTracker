"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteCardBenefit } from "@/lib/actions/catalog";

interface DeleteBenefitButtonProps {
  benefitId: string;
}

export function DeleteBenefitButton({ benefitId }: DeleteBenefitButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this benefit?")) return;
    
    setLoading(true);
    try {
      await deleteCardBenefit(benefitId);
    } catch (error) {
      console.error(error);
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
