import { Home as HomeIcon } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function HomePage() {
  return (
    <ComingSoon
      icon={HomeIcon}
      title="Your Home Dashboard"
      description="A personalized dashboard with recent activity, upcoming deadlines, and AI-powered suggestions is on the way."
    />
  );
}
