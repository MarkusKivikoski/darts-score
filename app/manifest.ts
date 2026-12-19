import type { MetadataRoute } from "next";
import { DEFAULT_LANGUAGE } from "@/lib/i18n/language";
import { MESSAGES } from "@/lib/i18n/messages";
import { APP_SHORT_NAME, THEME_COLORS } from "@/lib/constants";

/** The icon's paper colour, so the launch screen blends into the icon. */
const LAUNCH_BACKGROUND = "#f4f4f5";
const ICON_SIZES = [192, 512];

/** Written once at build time — required by the static export. */
export const dynamic = "force-static";

const messages = MESSAGES[DEFAULT_LANGUAGE];

/** Lets phones install the app. Icons come from `npm run icons`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: messages.appTitle,
    short_name: APP_SHORT_NAME,
    description: messages.appDescription,
    lang: DEFAULT_LANGUAGE,
    start_url: "/",
    display: "standalone",
    background_color: LAUNCH_BACKGROUND,
    theme_color: THEME_COLORS.light,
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
