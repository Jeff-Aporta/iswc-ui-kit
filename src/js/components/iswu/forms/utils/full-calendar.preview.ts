// @contexto INDICE.md · src/components/forms/README.md
/**
 * Behavior migrado desde HTML inline de iswc-full-calendar.
 * Se ejecuta en mount() tras pintar la definition JSON.
 * @param {import('@jeff-aporta/iswc-base/previews/_kit/schemas/preview.schemas.ts').PreviewMountContext} ctx
 */
export async function mount(ctx: import('@jeff-aporta/iswc-base/previews/_kit/schemas/preview.schemas.ts').PreviewMountContext): Promise<void> {
  const root = ctx.main;
  void root;
  const log = document.getElementById('log') as HTMLElement | null;
  const cal = document.querySelector<HTMLElement>('iswc-full-calendar');
  if (log && cal) {
    cal.addEventListener('iswc-event-click', (e: Event) => {
      const detail = (e as CustomEvent<{ event: { title: string; date: string; start: string } }>).detail;
      log.textContent = `${detail.event.title} @ ${detail.event.date} ${detail.event.start}\n` + log.textContent;
    });
    cal.addEventListener('iswc-reserva-click', (e: Event) => {
      const detail = (e as CustomEvent<{ reserva: { cliente?: string; mesa?: string; fecha: string } }>).detail;
      const linea = `Reserva ${detail.reserva.cliente ?? ''} (${detail.reserva.mesa ?? ''}) @ ${detail.reserva.fecha}\n`;
      log.textContent = linea + log.textContent;
    });
  }
}

export function unmount(): void {
  /* no-op: listeners del HTML legado no tenían teardown */
}
