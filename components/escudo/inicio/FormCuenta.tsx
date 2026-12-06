"use client";

// Crear cuenta (demostración): nombre y correo se guardan solo en este navegador.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { guardarCuenta } from "@/lib/escudo/demo";
import { Boton, Campo, claseEntrada } from "../ui";

export function FormCuenta() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const n = nombre.trim();
        const c = correo.trim();
        if (n.length < 2) return setError("Escribe tu nombre.");
        if (c && !/^\S+@\S+\.\S+$/.test(c)) return setError("Ese correo no parece válido.");
        guardarCuenta({ nombre: n.slice(0, 40), correo: c.slice(0, 80) });
        router.push("/inicio");
      }}
    >
      <Campo etiqueta="¿Cómo te llamas?" error={error ?? undefined}>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Camila" autoComplete="given-name" className={claseEntrada} maxLength={40} />
      </Campo>
      <Campo etiqueta="Correo (opcional)" ayuda="Es una cuenta de demostración: no se guarda en ningún servidor.">
        <input value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="camila@correo.cl" type="email" autoComplete="email" className={claseEntrada} maxLength={80} />
      </Campo>
      <Boton type="submit">Crear mi cuenta</Boton>
    </form>
  );
}
