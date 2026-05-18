import { auth } from "@/auth";
import { getRewardPrograms, getUserPointBalances } from "@/lib/actions/catalog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UpdateBalanceDialog } from "@/components/rewards/update-balance-dialog";
import { Wallet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RewardsPage() {
  const session = await auth();
  const userId = session?.user?.id || "default-user";
  
  const allPrograms = await getRewardPrograms().catch(() => []);
  const userBalances = await getUserPointBalances(userId).catch(() => []);
  
  const totalValue = userBalances.reduce((sum, ub) => {
    return sum + (ub.balance * ub.rewardProgram.pointValuation);
  }, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Rewards & Points</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Track your point balances across all programs and see their estimated value.</p>
      </div>

      <Card className="bg-blue-600 text-white border-none">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-full">
              <Wallet className="w-8 h-8" />
            </div>
            <div>
              <div className="text-sm font-medium text-blue-100 uppercase tracking-wider">Total Estimated Value</div>
              <div className="text-4xl font-bold">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Program Balances</CardTitle>
          <CardDescription>Update your points to see your total net worth in travel rewards.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Program</TableHead>
                <TableHead>Points Balance</TableHead>
                <TableHead>Valuation</TableHead>
                <TableHead>Estimated Value</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPrograms.map((program) => {
                const userBalance = userBalances.find((ub) => ub.rewardProgramId === program.id);
                const points = userBalance?.balance || 0;
                const value = points * program.pointValuation;

                return (
                  <TableRow key={program.id}>
                    <TableCell className="font-medium">{program.name}</TableCell>
                    <TableCell className="font-bold">{points.toLocaleString()}</TableCell>
                    <TableCell>${program.pointValuation.toFixed(4)}</TableCell>
                    <TableCell className="text-green-600 font-bold">${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                    <TableCell className="text-right">
                      <UpdateBalanceDialog 
                        userId={userId} 
                        programId={program.id} 
                        programName={program.name} 
                        currentBalance={points} 
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
