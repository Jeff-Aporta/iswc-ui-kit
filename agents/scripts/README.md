---
title: Los scripts (las herramientas)
Estado: vigente
Autor: Jeff Aporta
tags: [agents, scripts]
aliases: [scripts]
---

# Los scripts (las herramientas)

Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2.

> El estándar completo vive en el repo `dsh-homogenize`: `agents/specs/estandar-homogenizacion.md`.

## Los scripts

| Script | Qué hace |
|---|---|
| `formato/check-formato.mjs` | El detector de las TRES reglas de formato del autor (11-dic-2026): una sentencia por línea, un type por línea y `type` en vez de `interface`. Sin dependencias (Node puro). `node agentes/scripts/formato/check-formato.mjs --repo .` |
| `formato/codemod-formato.mjs` | Codemod de la regla 1: parte las líneas con dos sentencias (no toca la lógica). `--repo . [--aplicar]` |
| `formato/tipos-formato.mjs` | Codemod de las reglas 2 y 3: deja cada tipo en una línea y convierte `interface` en `type`. `--repo . [--aplicar]` |
| `verificar-paletas-consumidor.mjs` | Comprueba que las paletas de un plugin llegan al selector de un consumidor por CDN: el `palettes.json` publicado en el SHA pineado (cuántas entradas y cuántas con `init`), el selector del consumidor (cuántas opciones) y que la paleta elegida sobrevive a la recarga. `deno run -A agents/scripts/verificar-paletas-consumidor.mjs --pin <sha40> [--url <url del consumidor>]` |

La regla se hace **sola**: la prueba `agents/tests/estructura/formato-codigo.test.ts` llama a
`analizarRepo()` sobre la raíz del repo y sale en ROJO si alguien vuelve a romperla.

## Pendiente

Aún no hay nada aquí. Cuando se escriba un script, se añade a esta tabla y al `AGENTS.md`.
