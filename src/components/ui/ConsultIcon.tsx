import { MessageCircle, Phone, Video } from "lucide-react";
import type { ConsultType } from "@/lib/types";

const MAP = { chat: MessageCircle, audio: Phone, video: Video } as const;

export function ConsultIcon({ type, size = 20, className }: { type: ConsultType; size?: number; className?: string }) {
  const Icon = MAP[type];
  return <Icon size={size} className={className} aria-hidden />;
}
