"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BenefitTracker } from "@/components/cards/benefit-tracker";
import { CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Calendar, Clock, Edit2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { updateUserCard, removeUserCard } from "@/lib/actions/catalog";
import { Label } from "@/components/ui/label";

interface UserCardListItemProps {
  userId: string;
  uc: any;
  usages: any[];
}

export function UserCardListItem({ userId, uc, usages }: UserCardListItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState(new Date(uc.openedDate).toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  // Calculate value for this specific card
  const cardValue = uc.creditCard.benefits.reduce((sum: number, benefit: any) => {
    const benefitUsages = usages.filter((u) => u.cardBenefitId === benefit.id);
    const totalAmountUsed = benefitUsages.reduce((acc: number, u: any) => acc + (u.amountUsed || 0), 0);
    return sum + totalAmountUsed;
  }, 0);

  const netValue = cardValue - uc.creditCard.annualFee;

  // Calculate Renewal Date
  const openedDate = new Date(uc.openedDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let nextRenewal = new Date(openedDate);
  nextRenewal.setFullYear(today.getFullYear());
  
  if (nextRenewal < today) {
    nextRenewal.setFullYear(today.getFullYear() + 1);
  }

  const diffTime = nextRenewal.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const handleUpdateDate = async () => {
    setLoading(true);
    try {
      await updateUserCard(uc.id, { openedDate: new Date(editDate) });
      setIsEditing(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm("Are you sure you want to remove this card from your wallet?")) return;
    setLoading(true);
    try {
      await removeUserCard(uc.id);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card key={uc.id} className="overflow-hidden dark:border-zinc-800">
      <div className={cn(
        "h-2 w-full",
        netValue >= 0 ? "bg-green-500" : "bg-orange-500"
      )} />
      <CardHeader className="flex flex-row items-start justify-between">
        <div className="flex gap-4 items-start">
          <Button 
            variant="ghost" 
            size="icon" 
            className="mt-1 dark:text-gray-400 dark:hover:bg-zinc-800"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </Button>
          <div>
            <div className="flex items-center gap-2">
                <CardTitle className="text-xl dark:text-gray-100">{uc.creditCard.name}</CardTitle>
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6 dark:text-gray-400 dark:hover:text-gray-100" onClick={() => setIsEditing(true)}>
                        <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300" onClick={handleRemove}>
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            </div>
            <CardDescription className="dark:text-gray-400">{uc.creditCard.bank} • {uc.creditCard.rewardProgram.name}</CardDescription>
            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-zinc-500 font-medium">
                <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Gotten: {openedDate.toLocaleDateString()}
                </div>
                {uc.creditCard.annualFee > 0 && (
                    <div className={cn(
                        "flex items-center gap-1 px-2 py-0.5 rounded-full",
                        diffDays <= 30 ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400" : "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                    )}>
                        <Clock className="w-3 h-3" />
                        Renews in {diffDays} days ({nextRenewal.toLocaleDateString()})
                    </div>
                )}
            </div>
          </div>
        </div>
        <div className="flex gap-8">
          <div className="text-right">
            <div className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase">Annual Fee</div>
            <div className="text-lg font-bold text-gray-600 dark:text-gray-300">${uc.creditCard.annualFee}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase">Value Extracted</div>
            <div className="text-lg font-bold text-green-600 dark:text-green-400">${cardValue.toLocaleString()}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase">Net Position</div>
            <div className={cn(
              "text-lg font-black",
              netValue >= 0 ? "text-green-700 dark:text-green-300" : "text-orange-700 dark:text-orange-300"
            )}>
              {netValue >= 0 ? "+" : ""}${netValue.toLocaleString()}
            </div>
          </div>
        </div>
      </CardHeader>

      {isEditing && (
        <div className="px-6 pb-4 flex items-end gap-4 border-b border-gray-100 dark:border-zinc-800 mb-4 bg-gray-50 dark:bg-zinc-900/50 py-4">
            <div className="space-y-1">
                <Label htmlFor={`edit-date-${uc.id}`} className="text-[10px] uppercase font-bold text-gray-400 dark:text-zinc-500">Edit Date Obtained</Label>
                <input 
                    id={`edit-date-${uc.id}`}
                    type="date" 
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                />
            </div>
            <div className="flex gap-2">
                <Button size="sm" onClick={handleUpdateDate} disabled={loading}>
                    {loading ? "Saving..." : "Save"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)} className="dark:text-gray-400 dark:hover:text-gray-100">Cancel</Button>
            </div>
        </div>
      )}

      <CardContent>
        <div className="space-y-6">
          {/* Earning Rates Section (Always visible) */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-zinc-500 mb-3">Earning Rates</h4>
            <div className="flex flex-wrap gap-2">
              {uc.creditCard.earningRates.map((rate: any) => (
                <div key={rate.id} className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-md px-3 py-1.5 flex flex-col">
                  <span className="text-xs font-bold text-blue-700 dark:text-blue-400">{rate.category}</span>
                  <span className="text-lg font-black text-blue-900 dark:text-blue-200">{rate.multiplier}x</span>
                  {rate.description && (
                    <span className="text-[10px] text-blue-600 dark:text-blue-500 leading-tight mt-0.5 max-w-[120px]">{rate.description}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Benefit Tracking (Collapsible) */}
          {isExpanded && (
            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 dark:text-zinc-500">Benefit Tracking</h4>
                {netValue >= 0 ? (
                    <Badge className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/20 border-none flex gap-1 items-center">
                    <CheckCircle2 className="w-3 h-3" /> Profitable
                    </Badge>
                ) : (
                    <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/20 border-none flex gap-1 items-center">
                    <AlertCircle className="w-3 h-3" /> Fee Not Covered
                    </Badge>
                )}
              </div>
              <div className="grid gap-3">
                {uc.creditCard.benefits.length === 0 ? (
                  <div className="text-sm text-muted-foreground italic">No benefits listed for this card. Go to Admin to add some!</div>
                ) : (
                  uc.creditCard.benefits.map((benefit: any) => (
                    <BenefitTracker 
                      key={benefit.id} 
                      userId={userId} 
                      benefit={benefit} 
                      usages={usages.filter(u => u.cardBenefitId === benefit.id)} 
                    />
                  ))
                )}
              </div>
            </div>
          )}
          
          {!isExpanded && (
            <button 
                onClick={() => setIsExpanded(true)}
                className="w-full py-2 text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-50 dark:hover:bg-zinc-900/50 rounded-lg transition-colors border-2 border-dashed border-gray-100 dark:border-zinc-800"
            >
                View {uc.creditCard.benefits.length} Benefits & Track Usage
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
