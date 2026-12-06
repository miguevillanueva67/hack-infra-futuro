import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">Escudo de Pago Protegido</h1>
      <p className="text-lg text-gray-600">
        Paga una compra entre personas sin miedo: la plata queda retenida en Payku y se libera
        solo cuando escaneas el QR en la entrega.
      </p>
      <Link
        href="/escudo"
        className="rounded-lg bg-black px-4 py-3 text-center text-lg font-semibold text-white"
      >
        Crear un pago protegido
      </Link>
      <p className="text-sm text-gray-500">
        Demo de Hack Infra Futuro 2026 · plata simulada y datos ficticios.
      </p>
    </main>
  );
}
