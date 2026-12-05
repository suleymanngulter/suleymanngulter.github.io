import type { Config } from "@react-router/dev/config";

export default {
  // Statik hosting: runtime SSR yok, her dil sayfası build'de HTML olarak üretilir (SEO).
  ssr: false,
  prerender: ["/", "/en"],
} satisfies Config;
