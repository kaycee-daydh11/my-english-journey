import { requireUser } from "@/lib/supabase/server";
import { getLibraryItem } from "../../../actions/library";
import EditForm from "./edit-form";
import { Panel, Notice } from "@/components/ui";
import Link from "next/link";

export default async function EditLibraryItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  let item: Awaited<ReturnType<typeof getLibraryItem>>;
  try {
    item = await getLibraryItem(id);
  } catch (err: any) {
    return (
      <Panel title="无法加载">
        <Notice kind="error">找不到这条资料：{String(err?.message || err)}</Notice>
        <Link href="/library" className="mt-3 inline-block text-sm text-[var(--color-action)] underline">返回资料库</Link>
      </Panel>
    );
  }
  return <EditForm item={item as any} />;
}
