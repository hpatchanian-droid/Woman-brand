import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AppShell } from "@/components/nav/app-shell";
import { IngredientChecker, type Ingredient } from "@/components/ingredients/checker";
import ingredientsData from "@/data/ingredients.json";

export default async function IngredientsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const ingredients = ingredientsData as Ingredient[];
  return (
    <AppShell userName={session.user.name}>
      <div className="container max-w-4xl py-6 md:py-10">
        <header className="mb-6">
          <h1 className="font-display text-3xl text-lunara-ink">Ingredient checker</h1>
          <p className="text-sm text-muted-foreground">
            {ingredients.length} cosmetic ingredients, decoded.
          </p>
        </header>
        <IngredientChecker ingredients={ingredients} />
      </div>
    </AppShell>
  );
}
