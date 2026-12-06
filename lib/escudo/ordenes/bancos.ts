// Bancos de Chile con su código SBIF. Se usa para el proveedor falso y para
// mostrar el nombre del banco en la cuenta enmascarada. La lista oficial viene
// del proveedor de pagos (GET /api/banks?currency=clp en Payku).

export const BANCOS: readonly { codigo: string; nombre: string }[] = [
  { codigo: "001", nombre: "Banco de Chile" },
  { codigo: "009", nombre: "Banco Internacional" },
  { codigo: "012", nombre: "BancoEstado" },
  { codigo: "014", nombre: "Scotiabank" },
  { codigo: "016", nombre: "BCI" },
  { codigo: "028", nombre: "Banco BICE" },
  { codigo: "037", nombre: "Banco Santander" },
  { codigo: "039", nombre: "Itaú" },
  { codigo: "049", nombre: "Banco Security" },
  { codigo: "051", nombre: "Banco Falabella" },
  { codigo: "053", nombre: "Banco Ripley" },
  { codigo: "672", nombre: "Coopeuch" },
];

export function nombreBanco(codigo: string): string {
  return BANCOS.find((b) => b.codigo === codigo)?.nombre ?? `Banco ${codigo}`;
}
