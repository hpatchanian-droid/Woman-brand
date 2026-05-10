"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { format } from "date-fns";
import { Camera, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { safeJsonParse } from "@/lib/utils";

const TAGS = ["clear", "breakout", "dry", "oily", "puffy", "glowy", "sensitive", "menstrual", "ovulation"];

export interface SkinEntryDTO {
  id: string;
  date: string;
  photoUrl: string | null;
  notes: string;
  tags: string;
}

interface Props {
  entries: SkinEntryDTO[];
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function SkinDiary({ entries }: Props) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [active, setActive] = useState<SkinEntryDTO | null>(null);
  const [saving, setSaving] = useState(false);

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (file.size > 5_000_000) {
      toast.error("Image too large (max 5MB)");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setPhoto(dataUrl);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    multiple: false,
  });

  const reset = () => {
    setPhoto(null);
    setNotes("");
    setTags([]);
    setDate(format(new Date(), "yyyy-MM-dd"));
  };

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/diary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, photoUrl: photo, notes, tags }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Could not save entry");
      return;
    }
    toast.success("Entry saved");
    setCreating(false);
    reset();
    router.refresh();
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/diary/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not delete");
      return;
    }
    setActive(null);
    router.refresh();
  };

  const toggleTag = (t: string) =>
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" /> New entry
        </Button>
      </div>

      {entries.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p className="text-4xl mb-2">📷</p>
            <p>No entries yet. Snap your skin and watch it tell a story across your cycle.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
          {entries.map((e, i) => {
            const tagsArr = safeJsonParse<string[]>(e.tags, []);
            return (
              <motion.button
                key={e.id}
                onClick={() => setActive(e)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="text-left rounded-3xl overflow-hidden border border-lunara-rose/30 bg-white/70 hover:shadow-md transition-all"
              >
                <div className="aspect-square bg-lunara-blush relative">
                  {e.photoUrl ? (
                    <img src={e.photoUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-lunara-plum">
                      <Camera className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-2">
                  <p className="text-xs text-muted-foreground">{format(new Date(e.date), "MMM d")}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {tagsArr.slice(0, 2).map((t) => (
                      <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                    ))}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      <Dialog open={creating} onOpenChange={(v) => { setCreating(v); if (!v) reset(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New skin diary entry</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div
              {...getRootProps()}
              className={`rounded-3xl border-2 border-dashed ${isDragActive ? "border-lunara-plum bg-lunara-blush" : "border-lunara-rose/40 bg-white/50"} p-6 text-center cursor-pointer`}
            >
              <input {...getInputProps()} />
              {photo ? (
                <img src={photo} alt="preview" className="mx-auto rounded-2xl max-h-48 object-cover" />
              ) : (
                <div className="text-muted-foreground">
                  <Camera className="h-8 w-8 mx-auto mb-1" />
                  <p className="text-sm">Drop a photo or tap to upload</p>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="diary-date">Date</Label>
              <Input id="diary-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} max={format(new Date(), "yyyy-MM-dd")} />
            </div>
            <div>
              <Label htmlFor="diary-notes">Notes</Label>
              <Textarea id="diary-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any product changes, sleep, stress…" />
            </div>
            <div>
              <Label className="mb-1 block">Tags</Label>
              <div className="flex flex-wrap gap-1.5">
                {TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTag(t)}
                    className={`rounded-full border px-3 py-1 text-xs ${tags.includes(t) ? "bg-lunara-plum text-white border-lunara-plum" : "border-lunara-rose/40 hover:bg-lunara-blush"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button variant="primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent>
          {active && (
            <>
              <DialogHeader>
                <DialogTitle>{format(new Date(active.date), "EEEE, MMMM d")}</DialogTitle>
              </DialogHeader>
              {active.photoUrl && (
                <img src={active.photoUrl} alt="" className="rounded-2xl w-full object-cover max-h-80" />
              )}
              {active.notes && <p className="text-sm whitespace-pre-line">{active.notes}</p>}
              <div className="flex flex-wrap gap-1.5">
                {safeJsonParse<string[]>(active.tags, []).map((t) => (
                  <Badge key={t} variant="secondary">{t}</Badge>
                ))}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => remove(active.id)}>
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
                <DialogClose asChild>
                  <Button variant="primary">Close</Button>
                </DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
