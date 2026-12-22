---
title: Los runbooks (el CÓMO)
Estado: vigente
Autor: Jeff Aporta
tags: [agents, runbooks]
aliases: [runbooks]
---

# Los runbooks (el CÓMO)

Los **runbooks** describen el CÓMO: los encargos repetibles ya resueltos, con pasos numerados, verificación por paso y qué hacer si falla.

> El estándar completo vive en el repo `dsh-homogenize`: `agents/specs/estandar-homogenizacion.md`.

## Runbooks

| Runbook | Para qué sirve |
|---|---|
| [consolidar-componentes.md](consolidar-componentes.md) | Consolidar un grupo de componentes redundantes en UNA entrada pública (una sola implementación) y dejar los nombres viejos como alias (puente). |
| [componente-nuevo-en-la-lib.md](componente-nuevo-en-la-lib.md) | Crear un componente NUEVO en la LIB: los cuatro archivos, el registro, la página de prueba con DER, la e2e y el dist. |
| [modo-dev-en-el-shell.md](modo-dev-en-el-shell.md) | Poner las herramientas de DESARROLLO en el armazón de una app (el botón que borra la memoria guardada) sin que la app haga nada: una sola función que decide el modo dev, una fila en el pie y la carga perezosa del tag. |
