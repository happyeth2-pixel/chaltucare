import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="container-page py-8 text-sm text-muted">
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 font-medium text-red-800">
          Emergency? ChaltuCare is not for emergencies. Call <strong>907</strong> (ambulance) or go to the nearest hospital.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ChaltuCare</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms & consent</Link>
            <Link href="/apply" className="hover:text-ink">Join as a doctor</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
