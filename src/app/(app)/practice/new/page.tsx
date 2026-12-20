import { NewPracticeForm } from "../new-practice-form";

export default async function NewPracticePage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; date?: string }>;
}) {
  const params = await searchParams;
  return (
    <NewPracticeForm
      initialTopic={params.topic}
      initialDate={params.date}
    />
  );
}
