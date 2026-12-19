import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { EnglishOnlyNote } from "@/components/ui/EnglishOnlyNote";

export const metadata: Metadata = pageMeta({ title: "Terms & consent", description: "Terms of use and consent for online consultations on ChaltuCare.", path: "/terms" });

// TEMPLATE — have this reviewed by a qualified lawyer and medical professional before launch.
export default function TermsPage() {
  return (
    <article lang="en" className="container-page max-w-3xl space-y-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-bold">Terms of use & consent to online consultation</h1>
      <EnglishOnlyNote />
      <p className="alert-info">Draft template. It must be reviewed by a lawyer and against Ministry of Health telemedicine guidance before launch.</p>
      <h2 className="text-xl font-semibold">Not for emergencies</h2>
      <p className="alert-error">If you have chest pain, difficulty breathing, heavy bleeding, a seizure, signs of stroke, or any emergency, call 907 or go to the nearest hospital immediately.</p>
      <h2 className="text-xl font-semibold">What online consultation can and cannot do</h2>
      <p>A doctor cannot examine you physically online. They may advise you to visit a health facility in person, have tests done, or seek emergency care. You agree to give honest and complete information.</p>
      <h2 className="text-xl font-semibold">Payments and refunds</h2>
      <p>Consultations are confirmed after your payment is verified. If a confirmed consultation is cancelled by the doctor or ChaltuCare, you will be refunded. [Set your refund policy here.]</p>
      <h2 className="text-xl font-semibold">Consent</h2>
      <p>By creating an account you consent to receiving medical advice by chat, voice or video, and to your information being handled as described in our privacy policy.</p>
    </article>
  );
}
