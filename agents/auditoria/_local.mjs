// El ui-kit que se audita es el COMPILADO EN ESTE CHECKOUT: las peticiones al ui-kit del pin (jsDelivr)
// se sirven desde dist/ local. Con --local=0 se audita el publicado.
export async function usarLocal(ctx, url, arg) {
  if (arg.local === '0') return;
  await ctx.route(/https:\/\/cdn\.jsdelivr\.net\/gh\/Jeff-Aporta\/iswc-ui-kit@[0-9a-f]{40}\/(.*)$/, async (route) => {
    const m = route.request().url().match(/iswc-ui-kit@[0-9a-f]{40}\/(.*)$/);
    try { const r = await route.fetch({ url: `${url}/${m[1]}` }); await route.fulfill({ response: r }); } catch { await route.continue(); }
  });
}
