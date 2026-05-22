import { Library } from 'lucide-react';
import { ComingSoon } from '@/components/ComingSoon';

export default function LibraryPage() {
  return (
    <ComingSoon
      icon={Library}
      title="My Library"
      description="Save reusable templates, question banks, and reference material in one place. Stay tuned."
    />
  );
}
