import { auth } from "@/auth";
import { getUserPointBalances, getUserCards, getRewardPrograms } from "@/lib/actions/catalog";
import { getUserBenefitUsages } from "@/lib/actions/usage";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, CreditCard, RefreshCw, Plane, ArrowUpRight, TrendingUp, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { NewsFeed } from "@/components/dashboard/news-feed";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await auth();
  const userId = session?.user?.id || "default-user";

  const balances = await getUserPointBalances(userId).catch(() => []);
  const userCards = await getUserCards(userId).catch(() => []);
  const usages = await getUserBenefitUsages(userId).catch(() => []);
  const allPrograms = await getRewardPrograms().catch(() => []);

  // 1. Total Point Value Calculation
  const totalPointValue = balances.reduce((sum, b) => {
    return sum + (b.balance * b.rewardProgram.pointValuation);
  }, 0);

  // 2. Active Cards
  const activeCardsCount = userCards.length;
  const totalAnnualFees = userCards.reduce((sum, uc) => sum + uc.creditCard.annualFee, 0);

  // 3. Credits Extracted
  const totalExtractedValue = usages.reduce((sum, u) => sum + (u.amountUsed || 0), 0);
  const netWalletPosition = totalExtractedValue - totalAnnualFees;

  // 4. Recent Activity (Latest 5 usages)
  const recentUsages = [...usages]
    .sort((a, b) => new Date(b.usedDate).getTime() - new Date(a.usedDate).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Welcome back! Your points are worth approx. <span className="font-bold text-gray-900 dark:text-gray-100">${totalPointValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></p>
        </div>
        <div className="flex gap-2">
            <Link href="/flights">
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm transition-colors">
                    <Plane className="w-4 h-4" /> Find Award Flights
                </button>
            </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 uppercase tracking-wider">Total Value</CardTitle>
            <Wallet className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">${totalPointValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across {balances.length} programs
            </p>
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-600 uppercase tracking-wider">Active Wallet</CardTitle>
            <CreditCard className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">{activeCardsCount} Cards</div>
            <p className="text-xs text-muted-foreground mt-1">
              ${totalAnnualFees.toLocaleString()} in annual fees
            </p>
          </CardContent>
        </Card>

        <Card className={cn(
            "border-l-4",
            netWalletPosition >= 0 ? "border-l-green-500" : "border-l-orange-500"
        )}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-600 uppercase tracking-wider">Extracted Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-green-600">${totalExtractedValue.toLocaleString()}</div>
            <p className={cn(
                "text-xs font-bold mt-1",
                netWalletPosition >= 0 ? "text-green-700" : "text-orange-700"
            )}>
              {netWalletPosition >= 0 ? "+" : ""}${netWalletPosition.toLocaleString()} net position
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600 uppercase tracking-wider">Optimization</CardTitle>
            <RefreshCw className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black">
                {totalAnnualFees > 0 ? Math.round((totalExtractedValue / totalAnnualFees) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Fee-to-value ratio
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 shadow-sm border-gray-100 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest benefit usages.</CardDescription>
            </div>
            <Link href="/cards">
                <button className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest">Manage All</button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {recentUsages.length === 0 ? (
                    <div className="text-sm text-gray-500 dark:text-gray-400 italic py-4">No activity yet. Start tracking credits in your wallet!</div>
                ) : (
                    recentUsages.map((u: any) => {
                        const card = userCards.find(c => c.creditCard.benefits.some(b => b.id === u.cardBenefitId));
                        const benefit = card?.creditCard.benefits.find(b => b.id === u.cardBenefitId);
                        return (
                            <div key={u.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-50 dark:border-zinc-800 bg-gray-50/30 dark:bg-zinc-900/20">
                                <div className="flex items-center gap-3">
                                    <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full text-green-700 dark:text-green-400">
                                        <ArrowUpRight className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{benefit?.name || "Credit Used"}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{card?.creditCard.name} • {u.periodIdentifier}</p>
                                    </div>
                                </div>
                                <div className="text-sm font-black text-green-600 dark:text-green-400">+${u.amountUsed}</div>
                            </div>
                        );
                    })
                )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 shadow-sm border-gray-100 dark:border-zinc-800">
          <CardHeader>
            <CardTitle>Point Breakdown</CardTitle>
            <CardDescription>Estimated value by program.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {balances.length === 0 ? (
                    <div className="text-sm text-gray-500 dark:text-gray-400 italic py-4 text-center">Update your point balances in the Rewards section.</div>
                ) : (
                    balances.sort((a, b) => (b.balance * b.rewardProgram.pointValuation) - (a.balance * a.rewardProgram.pointValuation)).map((b) => (
                        <div key={b.id} className="space-y-1.5">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-bold text-gray-700 dark:text-gray-300">{b.rewardProgram.name}</span>
                                <span className="font-black text-gray-900 dark:text-gray-100">${(b.balance * b.rewardProgram.pointValuation).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-tighter">
                                <span>{b.balance.toLocaleString()} pts</span>
                                <span>@{b.rewardProgram.pointValuation * 100}¢ per pt</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                <div 
                                    className="bg-blue-600 h-full rounded-full transition-all duration-1000" 
                                    style={{ width: `${Math.min(100, ( (b.balance * b.rewardProgram.pointValuation) / totalPointValue) * 100)}%` }} 
                                />
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            {balances.length > 0 && (
                <div className="mt-6 p-4 rounded-xl bg-blue-600 text-white space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Total Combined Value</p>
                    <p className="text-2xl font-black">${totalPointValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Suspense fallback={<div className="h-64 bg-gray-50 dark:bg-zinc-900/50 animate-pulse rounded-3xl" />}>
        <NewsFeed />
      </Suspense>
    </div>
  );
}
