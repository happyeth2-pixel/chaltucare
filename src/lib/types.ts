export type Role = "patient" | "doctor" | "admin";
export type ConsultType = "chat" | "audio" | "video";
export type AppointmentStatus = "awaiting_payment" | "payment_review" | "confirmed" | "completed" | "cancelled";
export type PaymentStatus = "pending" | "under_review" | "approved" | "rejected" | "refunded";
export type DoctorStatus = "pending" | "approved" | "suspended";

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  phone: string | null;
  age: number | null;
  created_at: string;
}

export interface Doctor {
  id: string;
  status: DoctorStatus;
  specialty: string;
  bio: string;
  qualifications: string;
  license_number: string;
  years_experience: number;
  offers_chat: boolean;
  offers_audio: boolean;
  offers_video: boolean;
  price_chat: number;
  price_audio: number;
  price_video: number;
  slot_minutes: number;
  is_available: boolean;
  can_verify_payments: boolean;
  has_admin_access?: boolean; // full admin rights, granted by an admin
  created_at: string;
}

export interface DoctorWithProfile extends Doctor {
  profile: Pick<Profile, "full_name"> | null;
}

export interface Availability {
  id: number;
  doctor_id: string;
  weekday: number;
  start_time: string; // "HH:MM:SS"
  end_time: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
  account_name: string;
  account_number: string;
  instructions: string;
  is_active: boolean;
  sort_order: number;
  logo_path?: string | null;
  currency?: "ETB" | "USD";
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  consult_type: ConsultType;
  scheduled_at: string;
  duration_minutes: number;
  price: number;
  reason: string;
  status: AppointmentStatus;
  summary: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  appointment_id: string;
  amount: number;
  method_id: number | null;
  transaction_ref: string | null;
  receipt_path: string | null;
  status: PaymentStatus;
  rejection_reason: string | null;
  submitted_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

export interface Message {
  id: number;
  appointment_id: string;
  sender_id: string;
  body: string;
  attachment_path: string | null;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: string;
  title: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

/** Shape returned by server actions used with useActionState. */
export type ActionState = { error?: string; ok?: string } | null;
