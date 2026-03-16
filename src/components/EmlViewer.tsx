import { useEffect, useState, useRef } from 'react';
import PostalMime from 'postal-mime';
import { Mail, User, Clock, Paperclip, Download, Eye, X, Printer, ExternalLink, Star, Reply, MoreVertical, ChevronDown, FileText, Table, Image as ImageIcon } from 'lucide-react';
import { XlsxViewer } from './XlsxViewer';

interface EmlViewerProps {
  file: File;
}

export function EmlViewer({ file }: EmlViewerProps) {
  const [parsedEmail, setParsedEmail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAttachment, setSelectedAttachment] = useState<{ url: string, name: string, type: string, file?: File } | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const parseFile = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const parser = new PostalMime();
        const email = await parser.parse(arrayBuffer);
        
        // Auto-unwrap EML attachments that just contain a PDF
        if (email.attachments && email.attachments.length > 0) {
          for (let i = 0; i < email.attachments.length; i++) {
            const att = email.attachments[i];
            const filename = att.filename || '';
            if (att.mimeType === 'message/rfc822' || filename.toLowerCase().endsWith('.eml')) {
              try {
                const nestedParser = new PostalMime();
                const nestedEmail = await nestedParser.parse(att.content);
                
                const textBody = nestedEmail.text?.trim() || '';
                const htmlBody = nestedEmail.html?.replace(/<[^>]*>?/gm, '').trim() || '';
                const hasNoBody = textBody.length < 50 && htmlBody.length < 50;
                
                if (hasNoBody && nestedEmail.attachments?.length === 1) {
                  const nestedAtt = nestedEmail.attachments[0];
                  const nestedFilename = nestedAtt.filename || '';
                  if (nestedAtt.mimeType === 'application/pdf' || nestedFilename.toLowerCase().endsWith('.pdf')) {
                    email.attachments[i] = nestedAtt;
                  }
                }
              } catch (e) {
                console.error('Failed to parse nested EML for unwrapping', e);
              }
            }
          }
        }

        if (isMounted) {
          setParsedEmail(email);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error parsing EML:', err);
          setError('Failed to parse email file.');
          setLoading(false);
        }
      }
    };

    parseFile();

    return () => {
      isMounted = false;
    };
  }, [file]);

  useEffect(() => {
    if (parsedEmail?.html && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(parsedEmail.html);
        doc.close();
      }
    }
  }, [parsedEmail]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mr-3"></div>
        Parsing email...
      </div>
    );
  }

  if (error || !parsedEmail) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500">
        <Mail className="w-12 h-12 mb-4 opacity-50" />
        <p>{error || 'Could not read email contents.'}</p>
      </div>
    );
  }

  const { subject, from, to, cc, date, html, text, attachments } = parsedEmail;

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="px-6 py-5 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[22px] font-normal text-gray-900 leading-tight">
            {subject || '(No Subject)'}
          </h1>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><Printer className="w-5 h-5" /></button>
            <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><ExternalLink className="w-5 h-5" /></button>
          </div>
        </div>
        
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg shrink-0 mt-0.5">
            {from?.name ? from.name[0].toUpperCase() : from?.address?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2 truncate">
                <span className="font-bold text-sm text-gray-900 truncate">{from?.name || from?.address || 'Unknown'}</span>
                {from?.name && <span className="text-xs text-gray-500 truncate">&lt;{from.address}&gt;</span>}
              </div>
              <div className="text-xs text-gray-500 shrink-0 ml-4 flex items-center gap-2">
                {date && new Date(date).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                <button className="p-1 hover:bg-gray-100 rounded-full"><Star className="w-4 h-4" /></button>
                <button className="p-1 hover:bg-gray-100 rounded-full"><Reply className="w-4 h-4" /></button>
                <button className="p-1 hover:bg-gray-100 rounded-full"><MoreVertical className="w-4 h-4" /></button>
              </div>
            </div>
            
            <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
              to {to?.map((t: any) => t.name || t.address).join(', ') || 'me'}
              <ChevronDown className="w-3 h-3 cursor-pointer" />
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
              const blob = new Blob([att.content], { type: att.mimeType });
              const url = URL.createObjectURL(blob);
              const filename = att.filename || `attachment-${idx}`;
              const isEml = att.mimeType === 'message/rfc822' || filename.toLowerCase().endsWith('.eml');
              const isXlsx = att.mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || filename.toLowerCase().endsWith('.xlsx');
              const isPdf = att.mimeType === 'application/pdf' || filename.toLowerCase().endsWith('.pdf');
              const isImage = att.mimeType?.startsWith('image/');
              const isViewable = isImage || isPdf || att.mimeType?.startsWith('text/') || isEml || isXlsx;
              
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
                    <div className="text-xs text-gray-500 uppercase">{att.mimeType?.split('/')[1] || 'FILE'}</div>
                  </div>
                  {/* Hover actions */}
                  <div className="absolute inset-0 bg-white/90 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                    {isViewable && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const fileObj = new File([att.content], filename, { type: att.mimeType });
                          setSelectedAttachment({ url, name: filename, type: att.mimeType, file: fileObj });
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

      {/* Body */}
      <div className="flex-1 overflow-hidden relative bg-white">
        {html ? (
          <iframe
            ref={iframeRef}
            title="Email Content"
            className="w-full h-full border-none"
            sandbox="allow-same-origin allow-popups"
          />
        ) : (
          <div className="p-6 h-full overflow-y-auto whitespace-pre-wrap font-mono text-sm text-zinc-800">
            {text || 'No content to display.'}
          </div>
        )}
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
            {selectedAttachment.type === 'message/rfc822' || selectedAttachment.name.toLowerCase().endsWith('.eml') ? (
              <div className="w-full h-full bg-white shadow-md rounded-lg overflow-hidden border border-zinc-200">
                {selectedAttachment.file && <EmlViewer file={selectedAttachment.file} />}
              </div>
            ) : selectedAttachment.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || selectedAttachment.name.toLowerCase().endsWith('.xlsx') ? (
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
