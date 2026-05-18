import { auth } from "@/auth";
import { getCreditCards, getUserCards } from "@/lib/actions/catalog";
import { getUserBenefitUsages } from "@/lib/actions/usage";
import { Card } from "@/components/ui/card";
import { AddUserCardDialog } from "@/components/cards/add-user-card-dialog";
import { UserCardListItem } from "@/components/cards/user-card-list-item";

export const dynamic = "force-dynamic";

export default async function MyCardsPage() {
  const session = await auth();
  const userId = session?.user?.id || "default-user";
  
  const userCards = await getUserCards(userId).catch(() => []);
  const allCatalogCards = await getCreditCards().catch(() => []);
  const usages = await getUserBenefitUsages(userId).catch(() => []);
  
  const availableCards = allCatalogCards.filter(
    (catalogCard) => !userCards.some((uc) => uc.creditCardId === catalogCard.id)
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Cards</h1>
          <p className="text-gray-500 mt-2">Manage your wallet and track credit usage.</p>
        </div>
        <AddUserCardDialog userId={userId} availableCards={availableCards} />
      </div>

      <div className="grid gap-6">
        {userCards.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="text-muted-foreground italic mb-4">Your wallet is empty.</div>
            <AddUserCardDialog userId={userId} availableCards={availableCards} />
          </Card>
        ) : (
          userCards.map((uc) => (
            <UserCardListItem 
                key={uc.id} 
                userId={userId} 
                uc={uc} 
                usages={usages} 
            />
          ))
        )}
      </div>
    </div>
  );
}
