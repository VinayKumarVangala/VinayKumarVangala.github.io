import { useState } from 'react';
import { Mail, Linkedin, Github, Copy, Check } from 'lucide-react';
import { Button } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';

export const ContactApp = () => {
  const [copied, setCopied] = useState(false);

  const email = 'vinaykumarvangala05@gmail.com';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 rounded-2xl border border-border bg-surface-raised flex items-center justify-center text-accent">
          <Mail className="w-8 h-8" />
        </div>
      </div>
      <h2 className="text-xl font-bold text-primary-text mb-2">Contact</h2>
      <p className="text-secondary-text mb-8">Get in touch</p>

      <Card raised padded className="w-full">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface-raised flex items-center justify-center text-accent">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-primary-text">Email</div>
                <div className="text-sm text-muted-text break-all">{email}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={copyEmail}>
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span className="ml-1 text-xs">{copied ? 'Copied!' : 'Copy email'}</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => (window.location.href = `mailto:${email}`)}>
                <span className="text-xs">Send email</span>
              </Button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface-raised flex items-center justify-center text-accent">
                <Linkedin className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-primary-text">LinkedIn</div>
                <div className="text-sm text-muted-text">linkedin.com/in/vinay-kumar-vangala</div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open('https://linkedin.com/in/vinay-kumar-vangala', '_blank')}
            >
              <span className="text-xs">Open profile</span>
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-surface-raised flex items-center justify-center text-accent">
                <Github className="w-4 h-4" />
              </div>
              <div>
                <div className="font-medium text-primary-text">GitHub</div>
                <div className="text-sm text-muted-text">github.com/VinayKumarVangala</div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open('https://github.com/VinayKumarVangala', '_blank')}
            >
              <span className="text-xs">Open profile</span>
            </Button>
          </div>
        </div>
      </Card>

      <p className="mt-6 text-[12px] text-muted-text">
        No contact form — submissions cannot be lost. Use the email links above directly.
      </p>
    </div>
  );
};
