import { auth } from "@/auth";
import { getTransferPartners, getProgramTransferRules, getUserPointBalances } from "@/lib/actions/catalog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { RefreshCw } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TransferPartnersPage() {
  const session = await auth();
  const userId = session?.user?.id || "default-user";

  const partners = await getTransferPartners().catch(() => []);
  const rules = await getProgramTransferRules().catch(() => []);
  const userBalances = await getUserPointBalances(userId).catch(() => []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transfer Partners</h1>
        <p className="text-gray-500 mt-2">See how your points can be transferred to airlines and hotels.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((partner) => {
          const partnerRules = rules.filter((r) => r.transferPartnerId === partner.id);
          
          // Calculate combined points from all transferable programs
          const totalPoints = partnerRules.reduce((sum, rule) => {
            const balance = userBalances.find((ub) => ub.rewardProgramId === rule.rewardProgramId)?.balance || 0;
            return sum + (balance * rule.ratio);
          }, 0);

          return (
            <Card key={partner.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-bold">{partner.name}</CardTitle>
                <Badge variant={partner.type === "AIRLINE" ? "default" : "secondary"}>
                  {partner.type}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="mt-4 space-y-2">
                  <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">Combined Potential Points</div>
                  <div className="text-2xl font-bold text-blue-600">{Math.floor(totalPoints).toLocaleString()}</div>
                  
                  <div className="pt-4 space-y-1">
                    <div className="text-xs font-semibold text-gray-400 uppercase">Transfer Sources</div>
                    {partnerRules.length === 0 ? (
                      <div className="text-xs text-muted-foreground italic">No transfer rules defined.</div>
                    ) : (
                      partnerRules.map((rule) => {
                        const balance = userBalances.find((ub) => ub.rewardProgramId === rule.rewardProgramId)?.balance || 0;
                        return (
                          <div key={rule.id} className="flex justify-between text-xs py-1 border-b last:border-0">
                            <span className="text-gray-600">{rule.rewardProgram.name}</span>
                            <span className="font-medium">1 : {rule.ratio}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
