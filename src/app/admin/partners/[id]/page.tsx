import { getRewardPrograms } from "@/lib/actions/catalog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddTransferRuleDialog } from "@/components/admin/add-transfer-rule-dialog";
import { AddTransferBonusDialog } from "@/components/admin/add-transfer-bonus-dialog";
import { DeleteTransferRuleButton } from "@/components/admin/delete-transfer-rule-button";
import { DeleteTransferBonusButton } from "@/components/admin/delete-transfer-bonus-button";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PartnerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const partner = await prisma.transferPartner.findUnique({
    where: { id },
    include: {
      transferRules: {
        include: { rewardProgram: true }
      },
      transferBonuses: {
        include: { rewardProgram: true },
        where: { isActive: true }
      }
    }
  });

  if (!partner) {
    notFound();
  }

  const allPrograms = await getRewardPrograms().catch(() => []);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/admin">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{partner.name}</h1>
          <p className="text-gray-500 mt-2">{partner.type}</p>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Transfer Rules */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Transfer Sources</CardTitle>
              <CardDescription>Bank programs that transfer to {partner.name}.</CardDescription>
            </div>
            <AddTransferRuleDialog partnerId={partner.id} programs={allPrograms} />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bank Program</TableHead>
                  <TableHead>Ratio</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partner.transferRules.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No transfer sources defined.
                    </TableCell>
                  </TableRow>
                ) : (
                  partner.transferRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell className="font-medium">{rule.rewardProgram.name}</TableCell>
                      <TableCell>1 : {rule.ratio}</TableCell>
                      <TableCell className="text-right">
                        <DeleteTransferRuleButton ruleId={rule.id} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Transfer Bonuses */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Bonuses</CardTitle>
              <CardDescription>Limited time transfer bonuses.</CardDescription>
            </div>
            <AddTransferBonusDialog partnerId={partner.id} programs={allPrograms} />
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {partner.transferBonuses.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                    No active bonuses.
                  </div>
                ) : (
                  partner.transferBonuses.map((bonus) => (
                    <div key={bonus.id} className="flex items-center justify-between p-4 border rounded-lg bg-blue-50">
                      <div>
                        <div className="font-bold text-blue-700">{bonus.rewardProgram.name}</div>
                        <div className="text-2xl font-black text-blue-900">+{bonus.bonusPercentage * 100}% Bonus</div>
                        <div className="flex items-center gap-1 text-xs text-blue-600 mt-1">
                          <Calendar className="w-3 h-3" />
                          Expires: {bonus.expirationDate.toLocaleDateString()}
                        </div>
                      </div>
                      <DeleteTransferBonusButton bonusId={bonus.id} />
                    </div>
                  ))
                )}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
