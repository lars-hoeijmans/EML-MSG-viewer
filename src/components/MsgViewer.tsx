import { useEffect, useState } from 'react';
import MsgReader from 'msgreader';
import { Mail, Paperclip, Download, Eye, X, FileText, Table, Image as ImageIcon } from 'lucide-react';
import { EmlViewer } from './EmlViewer';
import { XlsxViewer } from './XlsxViewer';

interface MsgViewerProps {
  file: File;
}

function inferMimeTypeFromFilename(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.eml')) return 'message/rfc822';
  if (lower.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (lower.endsWith('.txt')) return 'text/plain';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'text/html';
  if (lower.endsWith('.csv')) return 'text/csv';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'application/octet-stream';
}

export function MsgViewer({ file }: MsgViewerProps) {
  const [parsedMsg, setParsedMsg] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAttachment, setSelectedAttachment] = useState<{ url: string, name: string, type: string, file?: File } | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const parseFile = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const reader = new MsgReader(arrayBuffer);
        const msg = reader.getFileData();
        
        const attachments = [];
        if (msg.attachments) {
          for (let i = 0; i < msg.attachments.length; i++) {
            attachments.push(reader.getAttachment(i));
          }
        }
        
        if (isMounted) {
          setParsedMsg({ ...msg, attachments });
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error parsing MSG:', err);
          setError('Failed to parse MSG file.');
          setLoading(false);
        }
      }
    };

    parseFile();

    return () => {
      isMounted = false;
    };
  }, [file]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mr-3"></div>
        Parsing MSG file...
      </div>
    );
  }

  if (error || !parsedMsg) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500">
        <Mail className="w-12 h-12 mb-4 opacity-50" />
        <p>{error || 'Could not read MSG contents.'}</p>
      </div>
    );
  }

  const { subject, senderName, senderEmail, body, attachments } = parsedMsg;

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className="px-6 py-5 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[22px] font-normal text-gray-900 leading-tight">
            {subject || '(No Subject)'}
          </h1>
        </div>
        
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg shrink-0 mt-0.5">
            {senderName ? senderName[0].toUpperCase() : senderEmail?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2 truncate">
                <span className="font-bold text-sm text-gray-900 truncate">{senderName || senderEmail || 'Unknown'}</span>
                {senderName && <span className="text-xs text-gray-500 truncate">&lt;{senderEmail}&gt;</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attachments */}
      {attachments && attachments.length > 0 && (
        <div className="px-6 pb-4 pt-2 border-t border-gray-100">
          <div className="text-sm text-gray-500 mb-3">{attachments.length} Attachments</div>
          <div className="flex flex-wrap gap-3">
            {attachments.map((att: any, idx: number) => {
              const filename = att.fileName || `attachment-${idx}`;
              const resolvedMimeType = att.mimeType || inferMimeTypeFromFilename(filename);
              const blob = new Blob([att.content], { type: resolvedMimeType });
              const url = URL.createObjectURL(blob);
              const isImage = resolvedMimeType.startsWith('image/');
              const isPdf = resolvedMimeType === 'application/pdf';
              const isEml = resolvedMimeType === 'message/rfc822';
              const isXlsx = resolvedMimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
              const isText = resolvedMimeType.startsWith('text/');
              const isViewable = isImage || isPdf || isText || isEml || isXlsx;
              
              return (
                <div key={idx} className="group relative flex items-center w-48 h-14 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer overflow-hidden">
                  <div className="w-14 h-full flex items-center justify-center bg-gray-100 border-r border-gray-200 shrink-0 overflow-hidden">
                    {isImage ? (
                      <img
                        src={url}
                        alt={filename}
                        className="w-full h-full object-cover"
                      />
                    ) : isPdf ? (
                      <object
                        data={`${url}#page=1&view=FitH&toolbar=0&navpanes=0&scrollbar=0`}
                        type="application/pdf"
                        className="w-full h-full pointer-events-none"
                      >
                        <FileText className="w-5 h-5 text-red-500" />
                      </object>
                    ) :
                     isXlsx ? <Table className="w-5 h-5 text-emerald-600" /> :
                     isEml ? <Mail className="w-5 h-5 text-blue-500" /> :
                     <Paperclip className="w-5 h-5 text-gray-500" />}
                  </div>
                  <div className="px-3 py-2 flex-1 min-w-0">
                    <div className="text-sm text-gray-700 truncate font-medium">{filename}</div>
                  </div>
                  <div className="absolute inset-0 bg-white/90 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                    {isViewable && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const fileObj = new File([att.content], filename, { type: resolvedMimeType });
                          setSelectedAttachment({ url, name: filename, type: resolvedMimeType, file: fileObj });
                        }}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                        title="View attachment"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <a
                      href={url}
                      download={filename}
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                      title="Download attachment"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden relative bg-white">
        <div className="p-6 h-full overflow-y-auto whitespace-pre-wrap font-mono text-sm text-zinc-800">
          {body || 'No content to display.'}
        </div>
      </div>

      {/* Attachment Viewer Modal */}
      {selectedAttachment && (
        <div className="absolute inset-0 z-50 flex flex-col bg-zinc-100/95 backdrop-blur-sm animate-in fade-in">
          <div className="flex items-center justify-between p-4 bg-white border-b border-zinc-200 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="font-medium text-zinc-800">{selectedAttachment.name}</span>
              <a
                href={selectedAttachment.url}
                download={selectedAttachment.name}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            </div>
            <button
              onClick={() => setSelectedAttachment(null)}
              className="p-2 text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-4 flex items-center justify-center">
            {selectedAttachment.type === 'message/rfc822' ? (
              <div className="w-full h-full bg-white shadow-md rounded-lg overflow-hidden border border-zinc-200">
                {selectedAttachment.file && <EmlViewer file={selectedAttachment.file} />}
              </div>
            ) : selectedAttachment.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ? (
              <div className="w-full h-full bg-white shadow-md rounded-lg overflow-hidden border border-zinc-200">
                {selectedAttachment.file && <XlsxViewer file={selectedAttachment.file} />}
              </div>
            ) : selectedAttachment.type.startsWith('image/') ? (
              <img
                src={selectedAttachment.url}
                alt={selectedAttachment.name}
                className="max-w-full max-h-full object-contain bg-white shadow-md rounded-lg"
              />
            ) : selectedAttachment.type === 'application/pdf' ? (
              <object
                data={`${selectedAttachment.url}#toolbar=0`}
                type="application/pdf"
                className="w-full h-full bg-white shadow-md rounded-lg"
              >
                <iframe
                  src={`${selectedAttachment.url}#toolbar=0`}
                  title={selectedAttachment.name}
                  className="w-full h-full border-none"
                />
              </object>
            ) : selectedAttachment.type.startsWith('text/') ? (
              <iframe
                src={selectedAttachment.url}
                title={selectedAttachment.name}
                className="w-full h-full bg-white shadow-md rounded-lg border-none"
              />
            ) : (
              <div className="text-zinc-500">Preview not available for this file type.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
