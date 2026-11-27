import { Component, type ReactNode } from 'react';
import { RotateCw } from 'lucide-react';
import { Button } from '@/components/shared/Button';

interface State {
  failed: boolean;
}

/** Keeps one app's failure inside its window instead of blanking the whole desktop. */
export class WindowErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex h-full flex-col items-start justify-center gap-3 p-6">
        <p className="text-base font-semibold text-primary-text">This app didn't load.</p>
        <p className="max-w-[46ch] text-sm text-secondary-text">The site was probably updated a moment ago. Reloading gets the latest version.</p>
        <Button variant="primary" size="sm" onClick={() => window.location.reload()}>
          <RotateCw className="h-4 w-4" aria-hidden="true" /> Reload
        </Button>
      </div>
    );
  }
}
