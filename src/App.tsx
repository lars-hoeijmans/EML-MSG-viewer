import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Viewer } from './components/Viewer';
import { getFilesFromDataTransfer } from './utils/fileReader';
import { FolderUp, Menu, Search as SearchIcon, Settings, HelpCircle, Grid, Mail } from 'lucide-react';

export default function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setIsLoading(true);

    try {
      const droppedFiles = await getFilesFromDataTransfer(e.dataTransfer.items);
      if (droppedFiles.length > 0) {
        setFiles((prev) => {
          const newFiles = [...prev];
          droppedFiles.forEach((f) => {
            if (!newFiles.some((existing) => existing.name === f.name && existing.size === f.size)) {
              newFiles.push(f);
            }
          });
          return newFiles.sort((a, b) => a.name.localeCompare(b.name));
        });
        if (!selectedFile) {
          setSelectedFile(droppedFiles[0]);
        }
      }
    } catch (error) {
      console.error('Error reading files:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedFile]);

  return (
    <div className="flex flex-col h-screen w-full bg-[#f6f8fc] overflow-hidden font-sans text-gray-800">
      {/* Drag overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-600/90 backdrop-blur-sm transition-all">
          <div className="flex flex-col items-center text-white">
            <FolderUp className="w-24 h-24 mb-6 animate-bounce" />
            <h2 className="text-3xl font-bold tracking-tight">Drop folder here</h2>
            <p className="text-blue-100 mt-2 text-lg">We'll find all EML, PDF, and XLSX files inside</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 bg-[#f6f8fc] shrink-0 h-16">
        <div className="flex items-center gap-4 w-[238px] shrink-0">
          <button className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-red-500" />
            <span className="text-[22px] text-gray-600 font-normal tracking-tight">Viewer</span>
          </div>
        </div>
        
        <div className="flex-1 max-w-[720px]">
          <div className="flex items-center bg-[#eaf1fb] rounded-full px-4 py-2.5 focus-within:bg-white focus-within:shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-all">
            <SearchIcon className="w-5 h-5 text-gray-600 mr-3" />
            <input
              type="text"
              placeholder="Search files"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none focus:outline-none text-base text-gray-700 placeholder-gray-600"
            />
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-4">
          <button className="p-2 hover:bg-gray-200 rounded-full transition-colors"><HelpCircle className="w-5 h-5 text-gray-600" /></button>
          <button className="p-2 hover:bg-gray-200 rounded-full transition-colors"><Settings className="w-5 h-5 text-gray-600" /></button>
          <button className="p-2 hover:bg-gray-200 rounded-full transition-colors"><Grid className="w-5 h-5 text-gray-600" /></button>
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center ml-2 font-medium text-sm">U</div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* File Selector (replaces Left Nav) */}
        {files.length > 0 && !isLoading && (
          <Sidebar
            files={files}
            selectedFile={selectedFile}
            onSelectFile={setSelectedFile}
            searchQuery={searchQuery}
          />
        )}

        {/* Main Content Area */}
        <main
          className={`flex-1 flex bg-white rounded-2xl mr-4 mb-4 shadow-sm overflow-hidden relative border border-gray-100 ${files.length === 0 ? 'ml-4' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isLoading && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-white/80 backdrop-blur-sm">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-600 font-medium">Reading files...</p>
              </div>
            </div>
          )}
          
          {files.length === 0 && !isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/50 p-8">
              <div className="max-w-md text-center">
                <div className="w-20 h-20 mx-auto bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-blue-100">
                  <FolderUp className="w-10 h-10" />
                </div>
                <h1 className="text-2xl font-semibold text-gray-900 mb-3">
                  Drop a folder to start
                </h1>
                <p className="text-gray-500 mb-8 leading-relaxed">
                  Drag and drop a folder anywhere on this screen. We'll automatically find and display all your .eml, .pdf, .xlsx, and .msg files.
                </p>
                
                <div className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer relative overflow-hidden group">
                  <span className="relative z-10">Or select a folder</span>
                  <input
                    type="file"
                    // @ts-ignore - webkitdirectory is non-standard but widely supported
                    webkitdirectory=""
                    directory=""
                    multiple
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                      setIsLoading(true);
                      try {
                        const fileList = Array.from(e.target.files || []) as File[];
                        const validFiles = fileList.filter(f => 
                          f.name.toLowerCase().endsWith('.eml') || 
                          f.name.toLowerCase().endsWith('.pdf') ||
                          f.name.toLowerCase().endsWith('.xlsx') ||
                          f.name.toLowerCase().endsWith('.msg')
                        );
                        
                        if (validFiles.length > 0) {
                          setFiles(validFiles.sort((a, b) => a.name.localeCompare(b.name)));
                          setSelectedFile(validFiles[0]);
                        }
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden">
              <Viewer file={selectedFile} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
