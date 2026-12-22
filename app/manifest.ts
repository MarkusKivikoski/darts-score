import type { MetadataRoute } from "next";
import { DEFAULT_LANGUAGE } from "@/shared/i18n/language";
import { MESSAGES } from "@/shared/i18n/messages";
import { APP_NAME } from "@/shared/lib/appInfo";
import { DEFAULT_THEME, THEME_COLORS } from "@/shared/lib/theme";

const ICON_SIZES = [192, 512];

/** Written once at build time — required by the static export. */
export const dynamic = "force-static";

const messages = MESSAGES[DEFAULT_LANGUAGE];

/** Lets phones install the app. Icons come from `npm run icons`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: messages.appDescription,
    lang: DEFAULT_LANGUAGE,
    start_url: "/",
    display: "standalone",
    background_color: THEME_COLORS[DEFAULT_THEME],
    theme_color: THEME_COLORS[DEFAULT_THEME],
    icons: ICON_SIZES.flatMap((size) => [
      { src: `/icons/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any" },
      {
        src: `/icons/icon-maskable-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose: "maskable",
      },
    ]),
  };
}
