import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { listApprovedDoctors } from "@/lib/data/doctors";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = pageMeta({ title: "Find a doctor online", description: "Choose a doctor in Ethiopia and see prices and open times for chat, voice or video consultations. Book in two minutes and pay with Telebirr or bank.", path: "/doctors" });

export default async function DoctorsPage(props: PageProps<"/doctors">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const all = await listApprovedDoctors();
  const doctors = q
    ? all.filter((d) => `${d.profile?.full_name} ${d.specialty}`.toLowerCase().includes(q))
    : all;

  return (
    <div className="container-page py-10">
      <PageHeader title="Find a doctor" subtitle="Choose a doctor to see prices and open times." />
      <form className="mb-6 flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Search by name or specialty" aria-label="Search doctors" className="input" />
        <button className="btn-secondary">Search</button>
      </form>
      {doctors.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}
        </div>
      ) : (
        <EmptyState title={q ? "No doctors match your search" : "No doctors yet"}>
          {q ? "Try a different word." : "Doctors will appear here once they are approved."}
        </EmptyState>
      )}
    </div>
  );
}
