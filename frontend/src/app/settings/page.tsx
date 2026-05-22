import { Settings } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={Settings}
      title="Settings"
      description="Profile, school details, and notification preferences will live here. Coming soon."
    />
  );
}
