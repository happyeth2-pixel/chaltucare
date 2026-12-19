import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-3xl font-bold">{t.common.notFoundTitle}</h1>
      <p className="mt-2 text-muted">{t.common.notFoundText}</p>
      <Link href="/" className="btn-primary mt-6">{t.common.goHome}</Link>
    </div>
  );
}
