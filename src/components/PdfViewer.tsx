import { useEffect, useState } from 'react';
import { FileText, HelpCircle, X } from 'lucide-react';

interface PdfViewerProps {
  file: File;
}

export function PdfViewer({ file }: PdfViewerProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    // Ensure the file has the correct MIME type for PDF rendering
    const blob = new Blob([file], { type: 'application/pdf' });
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  if (!url) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mr-3"></div>
        Loading PDF...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-zinc-100 relative">
      <div className="p-4 border-b border-gray-200 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <FileText className="w-5 h-5 text-red-500 shrink-0" />
          <h2 className="font-medium text-gray-800 truncate">{file.name}</h2>
        </div>
        <button
          onClick={() => setShowHelp(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-md transition-colors shrink-0 ml-4"
        >
          <HelpCircle className="w-4 h-4" />
          Not working?
        </button>
      </div>

      {showHelp && (
        <div className="absolute top-16 right-4 w-80 bg-white rounded-lg shadow-xl border border-zinc-200 z-10 p-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-zinc-900">PDF not loading?</h3>
            <button
              onClick={() => setShowHelp(false)}
              className="text-zinc-400 hover:text-zinc-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-zinc-600 mb-3">
            Due to security restrictions in the AI Studio preview environment, PDFs may not render correctly here.
          </p>
          <div className="bg-zinc-50 p-3 rounded-md border border-zinc-100">
            <p className="text-sm font-medium text-zinc-800 mb-1">How to fix:</p>
            <ol className="text-sm text-zinc-600 list-decimal list-inside space-y-1">
              <li>Right-click anywhere in the app</li>
              <li>Select <strong>"Open Frame in New Tab"</strong></li>
              <li>Use the app in the new tab</li>
            </ol>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        <object
          data={`${url}#toolbar=0`}
          type="application/pdf"
          className="w-full h-full border-none"
        >
          <iframe
            src={`${url}#toolbar=0`}
            title={file.name}
            className="w-full h-full border-none"
          />
        </object>
      </div>
    </div>
  );
}
