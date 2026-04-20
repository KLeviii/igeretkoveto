export default async function PromisePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Ígéret részletei</h1>
      <p className="mt-2 text-gray-600">ID: {id}</p>
    </main>
  );
}
