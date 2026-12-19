import { getI18n } from "@/lib/i18n/server";

/** For pages that exist only in English (legal drafts): says so in the visitor's language. */
export async function EnglishOnlyNote() {
  const { locale, t } = await getI18n();
  if (locale === "en") return null;
  return <p className="alert-info font-bold" lang={locale}>{t.common.englishOnly}</p>;
}
