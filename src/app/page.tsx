import Link from "next/link";
import { listApprovedDoctors } from "@/lib/data/doctors";
import { DoctorCard } from "@/components/doctors/DoctorCard";

const STEPS = [
  { n: 1, title: "Choose a doctor", text: "Pick a doctor, chat, voice or video, and a time that suits you." },
  { n: 2, title: "Pay and upload proof", text: "Pay with Telebirr or bank transfer, then upload a screenshot of the receipt." },
  { n: 3, title: "We confirm", text: "Our team checks your payment, usually within an hour during working hours." },
  { n: 4, title: "Talk to the doctor", text: "At your time, open the consultation and chat, call or video call." },
];

export default async function Home() {
  const doctors = (await listApprovedDoctors()).slice(0, 3);
  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-canvas">
        <div className="container-page grid gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-3 inline-block rounded-full bg-white px-3 py-1 text-sm font-medium text-brand-700 ring-1 ring-brand-200">
              Licensed doctors · Chat, voice & video
            </p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
              See a doctor from your phone, <span className="text-brand-600">today.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted">
              No travel, no queue. Book a consultation, pay with Telebirr or your bank, and talk to a doctor privately.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/doctors" className="btn-primary btn-lg">Talk to a doctor</Link>
              <Link href="#how" className="btn-secondary btn-lg">How it works</Link>
            </div>
          </div>
          <div className="card hidden p-6 lg:block">
            <div className="space-y-3">
              <div className="w-3/4 rounded-2xl rounded-tl-sm bg-canvas px-4 py-3">Hello doctor, my child has had a fever since yesterday.</div>
              <div className="ml-auto w-3/4 rounded-2xl rounded-tr-sm bg-brand-600 px-4 py-3 text-white">I&apos;m here to help. How high is the temperature, and is she drinking well?</div>
              <div className="flex gap-2 pt-2">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">💬 Chat</span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">📞 Voice</span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">🎥 Video</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="container-page py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="card">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-bold text-white">{s.n}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {doctors.length > 0 && (
        <section className="container-page py-6">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold sm:text-3xl">Our doctors</h2>
            <Link href="/doctors" className="font-semibold text-brand-700 hover:underline">See all →</Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}
          </div>
        </section>
      )}

      <section className="container-page py-14">
        <div className="card grid gap-6 bg-brand-900 p-8 text-white sm:grid-cols-3">
          <div><p className="text-lg font-semibold">🔒 Private</p><p className="mt-1 text-brand-100">Only you and your doctor can see your conversation.</p></div>
          <div><p className="text-lg font-semibold">🩺 Licensed doctors</p><p className="mt-1 text-brand-100">Every doctor&apos;s license is checked before they can join.</p></div>
          <div><p className="text-lg font-semibold">📱 Works on any phone</p><p className="mt-1 text-brand-100">No app to install. Open the website and talk.</p></div>
        </div>
      </section>
    </>
  );
}
