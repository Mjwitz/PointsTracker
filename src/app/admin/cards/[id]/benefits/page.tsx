import { getCreditCard } from "@/lib/actions/catalog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddBenefitDialog } from "@/components/admin/add-benefit-dialog";
import { EditBenefitDialog } from "@/components/admin/edit-benefit-dialog";
import { DeleteBenefitButton } from "@/components/admin/delete-benefit-button";

export const dynamic = "force-dynamic";

export default async function CardBenefitsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getCreditCard(id);

  if (!card) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/admin">
          <Button variant="outline" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{card.name} Benefits</h1>
          <p className="text-gray-500 mt-2">{card.bank} • {card.rewardProgram.name}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Card Benefits & Credits</CardTitle>
            <CardDescription>Manage the specific perks and credits for this card.</CardDescription>
          </div>
          <AddBenefitDialog cardId={card.id} />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Benefit Name</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {card.benefits.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                    No benefits added yet.
                  </TableCell>
                </TableRow>
              ) : (
                card.benefits.map((benefit) => (
                  <TableRow key={benefit.id}>
                    <TableCell className="font-medium">
                      {benefit.name}
                      {benefit.description && (
                        <p className="text-xs text-muted-foreground font-normal">{benefit.description}</p>
                      )}
                    </TableCell>
                    <TableCell>${benefit.value}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{benefit.frequency}</Badge>
                    </TableCell>
                    <TableCell className="text-right flex justify-end gap-1">
                      <EditBenefitDialog benefit={benefit} />
                      <DeleteBenefitButton benefitId={benefit.id} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
