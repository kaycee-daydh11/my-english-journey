import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditForm from "./edit-form";

export default async function EditPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: practice } = await supabase
    .from("practice_records")
    .select("*")
    .eq("id", id)
    .single();
  if (!practice) notFound();
  return <EditForm id={id} practice={practice as any} />;
}
