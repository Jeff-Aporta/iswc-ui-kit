// @contexto INDICE.md · src/components/layout/README.md
/**
 * session-menu.schemas.ts — tipos de `<iswc-session-menu>` (la sesion en la barra: el acceso y el menu
 * de sesion son el MISMO tag con distinto modo).
 */
import { z } from "zod";

const LoginChoiceSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: z.string().optional(),
});
export type LoginChoice = z.infer<typeof LoginChoiceSchema>;

const LoginModeSchema = z.enum(['password', 'token']);
export type LoginMode = z.infer<typeof LoginModeSchema>;

const LoginDropdownSubmitSchema = z.object({
  mode: LoginModeSchema,
  username: z.string(),
  password: z.string(),
  remember: z.boolean(),
  provider: z.string().optional(),
  token: z.string().optional(),
  choice: z.string().optional(),
});
export type LoginDropdownSubmit = z.infer<typeof LoginDropdownSubmitSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SessionMenuEventos = {
  'iswc-login-submit': { username: string; password: string };
  'iswc-logout': Record<string, never>;
};
