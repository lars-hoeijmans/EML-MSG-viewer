import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { Table } from 'lucide-react';

interface XlsxViewerProps {
  file: File;
}

export function XlsxViewer({ file }: XlsxViewerProps) {
  const [data, setData] = useState<{ [sheetName: string]: any[][] }>({});
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const parseFile = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        
        if (isMounted) {
          const sheetsData: { [sheetName: string]: any[][] } = {};
          workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            // Convert sheet to array of arrays
            const json = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
            sheetsData[sheetName] = json as any[][];
          });
          
          setData(sheetsData);
          setSheetNames(workbook.SheetNames);
          if (workbook.SheetNames.length > 0) {
            setActiveSheet(workbook.SheetNames[0]);
          }
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error parsing XLSX:', err);
          setError('Failed to parse spreadsheet file.');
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
        Parsing spreadsheet...
      </div>
    );
  }

  if (error || sheetNames.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500">
        <Table className="w-12 h-12 mb-4 opacity-50" />
        <p>{error || 'No data found in spreadsheet.'}</p>
      </div>
    );
  }

  const currentData = data[activeSheet] || [];

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white flex items-center gap-3 shrink-0">
        <Table className="w-5 h-5 text-emerald-600 shrink-0" />
        <h2 className="font-medium text-gray-800 truncate">{file.name}</h2>
      </div>

      {/* Sheet Tabs */}
      {sheetNames.length > 1 && (
        <div className="flex overflow-x-auto border-b border-zinc-200 bg-zinc-50 shrink-0 hide-scrollbar">
          {sheetNames.map(name => (
            <button
              key={name}
              onClick={() => setActiveSheet(name)}
              className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeSheet === name
                  ? 'border-emerald-500 text-emerald-700 bg-white'
                  : 'border-transparent text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {/* Table Data */}
      <div className="flex-1 overflow-auto bg-white p-4">
        {currentData.length === 0 ? (
          <div className="text-center text-zinc-500 mt-8">Empty sheet</div>
        ) : (
          <div className="inline-block min-w-full align-middle border border-zinc-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-zinc-200">
              <tbody className="divide-y divide-zinc-200 bg-white">
                {currentData.map((row, rowIndex) => (
                  <tr key={rowIndex} className={rowIndex === 0 ? 'bg-zinc-50 font-medium text-zinc-900' : 'hover:bg-zinc-50/50'}>
                    {/* Row Number Column */}
                    <td className="sticky left-0 bg-zinc-100 px-3 py-2 text-xs text-zinc-500 border-r border-zinc-200 w-10 text-center select-none">
                      {rowIndex + 1}
                    </td>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="px-4 py-2 text-sm text-zinc-700 whitespace-nowrap border-r border-zinc-200 last:border-r-0"
                      >
                        {cell !== null && cell !== undefined ? String(cell) : ''}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
