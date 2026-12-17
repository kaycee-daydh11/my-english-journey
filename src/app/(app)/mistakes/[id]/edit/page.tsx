import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditMistakeForm from "./edit-form";

export default async function EditMistakePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase.from("mistakes").select("*").eq("id", id).single();
  if (!item) notFound();
  return <EditMistakeForm id={id} item={item as any} />;
}
