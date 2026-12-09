import { cookies } from "next/headers";
import { LANG_COOKIE_NAME, normalizeLang, type Lang } from "@/lib/i18n";

export async function getServerLang(): Promise<Lang> {
  try {
    const cookieStore = await cookies();
    return normalizeLang(cookieStore.get(LANG_COOKIE_NAME)?.value);
  } catch {
    return "en";
  }
}
