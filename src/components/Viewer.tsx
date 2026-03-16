import { EmlViewer } from './EmlViewer';
import { PdfViewer } from './PdfViewer';
import { XlsxViewer } from './XlsxViewer';
import { MsgViewer } from './MsgViewer';
import { Mail, FileText, FolderOpen } from 'lucide-react';

interface ViewerProps {
  file: File | null;
}

export function Viewer({ file }: ViewerProps) {
  if (!file) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-400 bg-zinc-50/50">
        <div className="w-24 h-24 mb-6 rounded-full bg-indigo-50 flex items-center justify-center">
          <FolderOpen className="w-12 h-12 text-indigo-300" />
        </div>
        <h2 className="text-xl font-medium text-zinc-600 mb-2">No file selected</h2>
        <p className="text-sm text-zinc-500 max-w-sm text-center">
          Select a file from the sidebar to view its contents. Drag and drop a folder containing EML, PDF, XLSX, or MSG files to get started.
        </p>
      </div>
    );
  }

  const isEml = file.name.toLowerCase().endsWith('.eml');
  const isPdf = file.name.toLowerCase().endsWith('.pdf');
  const isXlsx = file.name.toLowerCase().endsWith('.xlsx');
  const isMsg = file.name.toLowerCase().endsWith('.msg');

  if (isEml) {
    return <EmlViewer file={file} />;
  }

  if (isPdf) {
    return <PdfViewer file={file} />;
  }

  if (isXlsx) {
    return <XlsxViewer file={file} />;
  }

  if (isMsg) {
    return <MsgViewer file={file} />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-zinc-400 bg-zinc-50/50">
      <div className="w-24 h-24 mb-6 rounded-full bg-red-50 flex items-center justify-center">
        <FileText className="w-12 h-12 text-red-300" />
      </div>
      <h2 className="text-xl font-medium text-zinc-600 mb-2">Unsupported file type</h2>
      <p className="text-sm text-zinc-500 text-center">
        This viewer only supports .eml, .pdf, .xlsx, and .msg files.
      </p>
    </div>
  );
}
