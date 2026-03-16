export async function getFilesFromDataTransfer(items: DataTransferItemList): Promise<File[]> {
  const files: File[] = [];
  const queue: any[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file') {
      const entry = item.webkitGetAsEntry();
      if (entry) {
        queue.push(entry);
      }
    }
  }

  while (queue.length > 0) {
    const entry = queue.shift();
    if (entry.isFile) {
      const file = await new Promise<File>((resolve, reject) => {
        entry.file(resolve, reject);
      });
      // We only care about .eml, .pdf, .xlsx, and .msg files
      if (file.name.toLowerCase().endsWith('.eml') || file.name.toLowerCase().endsWith('.pdf') || file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.msg')) {
        files.push(file);
      }
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let readEntries = await new Promise<any[]>((resolve, reject) => {
        reader.readEntries(resolve, reject);
      });
      while (readEntries.length > 0) {
        queue.push(...readEntries);
        readEntries = await new Promise<any[]>((resolve, reject) => {
          reader.readEntries(resolve, reject);
        });
      }
    }
  }

  return files;
}
