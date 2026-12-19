import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { EnglishOnlyNote } from "@/components/ui/EnglishOnlyNote";

export const metadata: Metadata = pageMeta({ title: "Privacy policy", description: "How ChaltuCare protects your messages, calls, payment receipts and personal details.", path: "/privacy" });

// TEMPLATE — have this reviewed by a qualified lawyer before launch.
export default function PrivacyPage() {
  return (
    <article lang="en" className="container-page max-w-3xl space-y-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-bold">Privacy policy</h1>
      <EnglishOnlyNote />
      <p className="alert-info">Draft template. It must be reviewed against Ethiopian law (including the Personal Data Protection Proclamation No. 1321/2024) before launch.</p>
      <h2 className="text-xl font-semibold">What we collect</h2>
      <p>Your name, age, phone number and email; the consultations you book; messages, photos and files you share with your doctor; payment receipts you upload; and notes your doctor writes.</p>
      <h2 className="text-xl font-semibold">Who can see it</h2>
      <p>Only you and the doctor you book can read your consultation messages. Doctors&apos; private notes are visible only to that doctor and to authorised administrators. Payment receipts are visible to you and to staff who verify payments. We do not sell your data.</p>
      <h2 className="text-xl font-semibold">Calls</h2>
      <p>Voice and video calls are sent through an encrypted connection and are not recorded by ChaltuCare.</p>
      <h2 className="text-xl font-semibold">How long we keep it</h2>
      <p>We keep medical records for the period required by law. You can ask us to correct your details or delete your account by contacting support.</p>
      <h2 className="text-xl font-semibold">Contact</h2>
      <p>Questions about your data: [support email / phone].</p>
    </article>
  );
}
