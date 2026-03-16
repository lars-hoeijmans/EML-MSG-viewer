import { FileText, Mail, Table } from 'lucide-react';
import { useState, useEffect } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarProps {
  files: File[];
  selectedFile: File | null;
  onSelectFile: (file: File) => void;
  searchQuery: string;
}

export function Sidebar({ files, selectedFile, onSelectFile, searchQuery }: SidebarProps) {
  const [width, setWidth] = useState(250);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = e.clientX;
      if (newWidth >= 200 && newWidth <= 800) {
        setWidth(newWidth);
      }
    };
    const handleMouseUp = () => {
      setIsResizing(false);
    };
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div 
      style={{ width: `${width}px` }}
      className="flex flex-col h-full shrink-0 relative py-2 pr-4"
    >
      {/* Drag handle */}
      <div
        className="absolute top-0 right-0 w-2 h-full cursor-col-resize hover:bg-blue-500/20 active:bg-blue-500/40 z-20 transition-colors"
        onMouseDown={(e) => {
          e.preventDefault();
          setIsResizing(true);
        }}
      />
      <div className="flex-1 overflow-y-auto">
        {filteredFiles.length === 0 ? (
          <div className="text-center text-sm text-gray-500 py-8">
            No files found
          </div>
        ) : (
          filteredFiles.map((file, index) => {
            const isEml = file.name.toLowerCase().endsWith('.eml');
            const isXlsx = file.name.toLowerCase().endsWith('.xlsx');
            const isMsg = file.name.toLowerCase().endsWith('.msg');
            const isSelected = selectedFile === file;
            return (
              <button
                key={`${file.name}-${index}`}
                onClick={() => onSelectFile(file)}
                className={cn(
                  "w-full flex items-center gap-4 px-6 py-2 rounded-r-full text-left transition-colors group",
                  isSelected
                    ? "bg-[#c2e7ff] text-[#041e49]"
                    : "hover:bg-gray-100 text-gray-700"
                )}
              >
                {isEml || isMsg ? (
                  <Mail className={cn("w-4 h-4 shrink-0", isSelected ? "text-[#041e49]" : "text-gray-500")} />
                ) : isXlsx ? (
                  <Table className={cn("w-4 h-4 shrink-0", isSelected ? "text-emerald-700" : "text-gray-500")} />
                ) : (
                  <FileText className={cn("w-4 h-4 shrink-0", isSelected ? "text-red-700" : "text-gray-500")} />
                )}
                <span className={cn("text-sm truncate", isSelected ? "font-bold" : "font-medium")}>
                  {file.name.replace(/\.(eml|pdf|xlsx)$/i, '')}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
