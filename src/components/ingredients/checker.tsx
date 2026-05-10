"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface Ingredient {
  name: string;
  rating: "Good" | "Moderate" | "Avoid";
  description: string;
  category: string;
}

interface Props {
  ingredients: Ingredient[];
}

export function IngredientChecker({ ingredients }: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "Good" | "Moderate" | "Avoid">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ingredients.filter((i) => {
      if (filter !== "all" && i.rating !== filter) return false;
      if (!q) return true;
      return i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    });
  }, [ingredients, query, filter]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search niacinamide, retinol, fragrance…"
          className="pl-10"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {(["all", "Good", "Moderate", "Avoid"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1 text-sm ${filter === f ? "bg-lunara-plum text-white border-lunara-plum" : "border-lunara-rose/40 bg-white/70 hover:bg-lunara-blush"}`}
          >
            {f === "all" ? "All" : f}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((i) => (
          <Card key={i.name}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg text-lunara-ink">{i.name}</h3>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{i.category}</p>
                </div>
                <Badge variant={i.rating === "Good" ? "good" : i.rating === "Moderate" ? "moderate" : "avoid"}>
                  {i.rating}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{i.description}</p>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full text-center text-muted-foreground py-12">
            No matches. Try a different keyword.
          </p>
        )}
      </div>
    </div>
  );
}
