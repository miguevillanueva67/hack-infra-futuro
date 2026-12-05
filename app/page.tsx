export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">Gobierno listo para agentes</h1>
      <p className="text-lg text-gray-600">
        Proyecto del equipo para Hack Infra Futuro 2026. Un servidor MCP que permite a
        cualquier agente de IA consultar datos de gobierno.
      </p>
      <div className="rounded-lg border p-4">
        <p className="font-semibold">Conecta tu agente a:</p>
        <code className="text-sm">https://hack-infra-futuro-gamma.vercel.app/api/mcp</code>
      </div>
    </main>
  );
}
