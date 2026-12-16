import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "streamearn8",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-15",
    observability: {
      enabled: true,
      traces: { enabled: true },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv(),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text("https://palwdmhniyhyftssbmtu.supabase.co"),
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: bindings.text("sb_publishable_yJJ179rSd7vAdbsUf_hZyQ_uCRS41Ht"),
    },
  }),
});
