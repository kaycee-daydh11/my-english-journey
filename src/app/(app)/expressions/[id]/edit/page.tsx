import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditExpressionForm from "./edit-form";

export default async function EditExpressionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: item } = await supabase.from("expressions").select("*").eq("id", id).single();
  if (!item) notFound();
  return <EditExpressionForm id={id} item={item as any} />;
}
