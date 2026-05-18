import { getRewardPrograms, getCreditCards, getTransferPartners } from "@/lib/actions/catalog";
import { getConfig } from "@/lib/actions/config";
import { ConfigManager } from "@/components/admin/config-manager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddProgramDialog } from "@/components/admin/add-program-dialog";
import { AddCardDialog } from "@/components/admin/add-card-dialog";
import { EditProgramDialog } from "@/components/admin/edit-program-dialog";
import { DeleteProgramButton } from "@/components/admin/delete-program-button";
import { DeleteCardButton } from "@/components/admin/delete-card-button";
import { AddPartnerDialog } from "@/components/admin/add-partner-dialog";
import Link from "next/link";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const programs = await getRewardPrograms().catch(() => []);
  const cards = await getCreditCards().catch(() => []);
  const partners = await getTransferPartners().catch(() => []);
  const seatsAeroKey = await getConfig("SEATS_AERO_API_KEY");

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Catalog</h1>
          <p className="text-gray-500 mt-2">Manage the global list of reward programs, cards, and partners.</p>
        </div>
      </div>

      <div className="grid gap-8">
        {/* System Configuration */}
        <ConfigManager initialApiKey={seatsAeroKey} />

        {/* Reward Programs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Reward Programs</CardTitle>
              <CardDescription>Major bank and loyalty programs.</CardDescription>
            </div>
            <AddProgramDialog />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Valuation (USD)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {programs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No programs found. Use the seed script or add one manually.
                    </TableCell>
                  </TableRow>
                ) : (
                  programs.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>${p.pointValuation.toFixed(4)}</TableCell>
                      <TableCell className="text-right flex justify-end gap-2">
                        <EditProgramDialog program={p} />
                        <DeleteProgramButton programId={p.id} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Credit Cards */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Credit Cards</CardTitle>
              <CardDescription>Manage cards and their benefits.</CardDescription>
            </div>
            <AddCardDialog programs={programs} />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Card Name</TableHead>
                  <TableHead>Bank</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Annual Fee</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cards.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No cards found.
                    </TableCell>
                  </TableRow>
                ) : (
                  cards.map((c: any) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">
                        <div>{c.name}</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {c.earningRates?.slice(0, 3).map((r: any) => (
                            <span key={r.id} className="text-[10px] bg-blue-50 text-blue-700 px-1 rounded border border-blue-100">
                              {r.multiplier}x {r.category}
                            </span>
                          ))}
                          {c.earningRates?.length > 3 && <span className="text-[10px] text-gray-400">+{c.earningRates.length - 3} more</span>}
                        </div>
                      </TableCell>
                      <TableCell>{c.bank}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {c.rewardProgram.name}
                        </Badge>
                      </TableCell>
                      <TableCell>${c.annualFee}</TableCell>
                      <TableCell className="text-right flex justify-end gap-2">
                        <Link href={`/admin/cards/${c.id}/benefits`}>
                          <Button size="sm" variant="ghost">Edit Benefits</Button>
                        </Link>
                        <DeleteCardButton cardId={c.id} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Transfer Partners */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Transfer Partners</CardTitle>
              <CardDescription>Airline and hotel loyalty programs.</CardDescription>
            </div>
            <AddPartnerDialog />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {partners.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No partners found.
                    </TableCell>
                  </TableRow>
                ) : (
                  partners.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>
                        <Badge variant={p.type === "AIRLINE" ? "default" : "secondary"}>
                          {p.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/admin/partners/${p.id}`}>
                          <Button size="sm" variant="ghost">Manage Sources & Bonuses</Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
