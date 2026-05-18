"use client";

import { useState } from "react";
import { updateBenefitUsage } from "@/lib/actions/usage";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface BenefitTrackerProps {
  userId: string;
  benefit: {
    id: string;
    name: string;
    value: number;
    frequency: string;
  };
  usages: { periodIdentifier: string; amountUsed: number }[];
}

export function BenefitTracker({ userId, benefit, usages }: BenefitTrackerProps) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth(); // 0-11
  
  const getPeriods = () => {
    switch (benefit.frequency) {
      case "MONTHLY":
        return Array.from({ length: 12 }, (_, i) => ({
          id: `${currentYear}-${String(i + 1).padStart(2, "0")}`,
          label: new Date(currentYear, i).toLocaleString("default", { month: "short" }),
        }));
      case "QUARTERLY":
        return [1, 2, 3, 4].map((q) => ({
          id: `${currentYear}-Q${q}`,
          label: `Q${q}`,
        }));
      case "BI_YEARLY":
        return [
          { id: `${currentYear}-H1`, label: "H1" },
          { id: `${currentYear}-H2`, label: "H2" },
        ];
      case "YEARLY":
        return [{ id: `${currentYear}`, label: `${currentYear}` }];
      case "EVERY_4_YEARS":
        const cycleStart = currentYear - (currentYear % 4);
        return [{ id: `${cycleStart}-${cycleStart + 3}`, label: `${cycleStart}-${cycleStart + 3}` }];
      default:
        return [{ id: "one-time", label: "Used" }];
    }
  };

  const periods = getPeriods();
  
  // Calculate the value per period (e.g., $120 total / 12 months = $10 per month)
  const getPeriodValue = () => {
    switch (benefit.frequency) {
      case "MONTHLY": return benefit.value / 12;
      case "QUARTERLY": return benefit.value / 4;
      case "BI_YEARLY": return benefit.value / 2;
      default: return benefit.value;
    }
  };

  const periodValue = getPeriodValue();
  
  // Initialize with current period or first period
  const defaultPeriod = periods.find(p => {
    if (benefit.frequency === "MONTHLY") return p.id === `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;
    if (benefit.frequency === "QUARTERLY") return p.id === `${currentYear}-Q${Math.floor(currentMonth / 3) + 1}`;
    if (benefit.frequency === "BI_YEARLY") return p.id === `${currentYear}-H${currentMonth < 6 ? "1" : "2"}`;
    return true;
  }) || periods[0];

  const [selectedPeriodId, setSelectedPeriodId] = useState(defaultPeriod.id);
  const [loading, setLoading] = useState(false);
  const [localAmount, setLocalAmount] = useState<number | null>(null);

  const selectedUsage = usages.find(u => u.periodIdentifier === selectedPeriodId);
  const amountUsed = selectedUsage?.amountUsed || 0;
  
  // The value shown in the UI: prefer local state if we're actively editing
  const displayAmount = localAmount !== null ? localAmount : amountUsed;
  const remaining = periodValue - displayAmount;

  // Sync local state when period selection changes
  const handlePeriodSelect = (id: string) => {
    setSelectedPeriodId(id);
    setLocalAmount(null); // Reset local override to show saved value for new period
  };

  const handleUpdateAmount = async (val: number) => {
    const newAmount = Math.max(0, Math.min(val, periodValue));
    setLocalAmount(newAmount); // Update UI immediately
    
    try {
      setLoading(true);
      await updateBenefitUsage({
        userId,
        cardBenefitId: benefit.id,
        periodIdentifier: selectedPeriodId,
        amountUsed: newAmount,
      });
    } catch (error) {
      console.error("Failed to update benefit usage:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 border rounded-xl bg-white dark:bg-zinc-900/50 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-bold text-gray-900 dark:text-gray-100">{benefit.name}</span>
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 tracking-wider uppercase">{benefit.frequency}</span>
        </div>
        <div className="text-right">
          <div className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase">Period Value</div>
          <div className="text-lg font-black text-green-600 dark:text-green-400">${periodValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>
      </div>
      
      {/* Period Selection */}
      <div className="flex flex-wrap gap-1.5">
        {periods.map((period) => {
          const usage = usages.find((u) => u.periodIdentifier === period.id);
          const used = usage?.amountUsed || 0;
          const isFullyUsed = used >= periodValue && periodValue > 0;
          const isPartiallyUsed = used > 0 && used < periodValue;
          const isSelected = selectedPeriodId === period.id;

          return (
            <button
              key={period.id}
              onClick={() => handlePeriodSelect(period.id)}
              className={cn(
                "px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all border-2",
                isSelected 
                  ? "border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 ring-2 ring-blue-100 dark:ring-blue-900/10" 
                  : "border-transparent bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-700",
                !isSelected && isFullyUsed && "bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400",
                !isSelected && isPartiallyUsed && "bg-orange-50 dark:bg-orange-900/10 text-orange-700 dark:text-orange-400"
              )}
            >
              {period.label}
              {used > 0 && !isSelected && (
                <span className="ml-1 opacity-60">(${used.toFixed(0)})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Slider and Controls */}
      <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded-lg space-y-4 border border-gray-100 dark:border-zinc-800">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <div className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase">Usage for {periods.find(p => p.id === selectedPeriodId)?.label}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-gray-900 dark:text-gray-100">${displayAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span className="text-sm text-gray-500 dark:text-zinc-400 font-medium">used</span>
              {loading && <span className="text-[10px] text-blue-500 animate-pulse font-bold ml-2">SAVING...</span>}
            </div>
          </div>
          <div className="text-right space-y-1">
            <div className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-tighter">Remaining</div>
            <div className={cn(
                "text-lg font-bold",
                remaining <= 0.01 ? "text-green-600 dark:text-green-400" : remaining < periodValue ? "text-orange-600 dark:text-orange-400" : "text-gray-400 dark:text-zinc-500"
            )}>
              ${Math.max(0, remaining).toFixed(2)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Slider 
            max={periodValue} 
            value={displayAmount} 
            onValueChange={handleUpdateAmount}
            className="flex-1"
          />
          <div className="w-24">
            <Input 
              type="number" 
              className="h-8 text-sm font-bold text-center dark:bg-zinc-900 dark:border-zinc-800"
              value={displayAmount}
              onChange={(e) => handleUpdateAmount(parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        {remaining > 0.01 && remaining < periodValue && (
            <p className="text-[10px] text-orange-600 dark:text-orange-400 font-bold uppercase tracking-wide flex items-center gap-1">
                ⚠️ Partially Used: You have ${remaining.toFixed(2)} left to spend this period.
            </p>
        )}
        {remaining <= 0.01 && displayAmount > 0 && (
             <p className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wide flex items-center gap-1">
                ✅ Fully Optimized: You've used the entire credit.
            </p>
        )}
        {displayAmount === 0 && (
             <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wide flex items-center gap-1">
                ⚪ Unused: Don't let this credit go to waste!
            </p>
        )}
      </div>
    </div>
  );
}
