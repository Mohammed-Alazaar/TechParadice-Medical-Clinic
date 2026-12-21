import {
  Baby, Bone, Brain, Ear, Eye, FlaskConical, HeartPulse, ScanHeart, Smile, Sparkles,
  Stethoscope, Syringe, Venus, Video, type LucideProps,
} from "lucide-react";
import type { IconName } from "@/lib/data";

const map = {
  stethoscope: Stethoscope,
  "heart-pulse": HeartPulse,
  baby: Baby,
  bone: Bone,
  brain: Brain,
  eye: Eye,
  smile: Smile,
  venus: Venus,
  flask: FlaskConical,
  scan: ScanHeart,
  syringe: Syringe,
  sparkles: Sparkles,
  ear: Ear,
  video: Video,
} satisfies Record<IconName, React.ComponentType<LucideProps>>;

export function ServiceIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Cmp = map[name];
  return <Cmp aria-hidden="true" strokeWidth={1.6} {...props} />;
}
