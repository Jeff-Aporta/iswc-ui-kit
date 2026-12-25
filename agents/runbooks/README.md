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
| [paletas-del-plugin-en-el-consumidor.md](paletas-del-plugin-en-el-consumidor.md) | Publicar las paletas propias del plugin (las 30 bases con su `init` y sus 7 variantes) para que un consumidor por CDN las vea en su selector: el archivo de ruta fija, el prefijo del plugin, el pin del consumidor y las tres comprobaciones. |
| [red-directa-en-los-gates.md](red-directa-en-los-gates.md) | Que los gates (build, salud, e2e y el gate de reportes del CRM) no se caigan por el proxy del entorno: el proxy del nodo no tuneliza el CDN ni GitHub y todo lo que baja de la red falla con «unsuccessful tunnel» o «CONNECT tunnel failed». |
