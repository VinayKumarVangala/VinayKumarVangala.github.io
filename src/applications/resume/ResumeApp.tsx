import { FileText, Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/shared/Button';

export const ResumeApp = () => {
  const resumeUrl = '/media/VANGALA VINAY KUMAR.pdf';

  const downloadResume = () => {
    const link = document.createElement('a');
    link.href = resumeUrl;
    link.download = 'Vangala_Vinay_Kumar_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center">
      <div className="max-w-lg">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl border border-border bg-surface-raised flex items-center justify-center text-accent">
            <FileText className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-primary-text mb-2">Resume</h2>
        <p className="text-secondary-text mb-6">
          Professional resume of Vinay Kumar Vangala.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="primary" size="lg" onClick={downloadResume} className="w-full sm:w-auto">
            <Download className="w-4 h-4 mr-2" /> Download PDF
          </Button>
          <Button variant="ghost" size="lg" onClick={() => window.open(resumeUrl, '_blank')} className="w-full sm:w-auto">
            <ExternalLink className="w-4 h-4 mr-2" /> Open in new tab
          </Button>
        </div>
        <p className="mt-6 text-[12px] text-muted-text">
          Stored at <code className="bg-surface border border-border px-1.5 rounded">/media/VANGALA VINAY KUMAR.pdf</code>
        </p>
      </div>
    </div>
  );
};
