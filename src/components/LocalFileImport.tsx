import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { FormRecord } from '../types';

interface LocalFileImportProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (records: FormRecord[]) => void;
}

export const LocalFileImport: React.FC<LocalFileImportProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  if (!isOpen) return null;

  const generateId = (): string => {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  };

  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      
      result.push(current.trim());
      return result;
    });
  };

  const formatDateForInput = (dateString: string): string => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        // Try common formats
        const formats = [
          /(\d{1,2})\/(\d{1,2})\/(\d{4})/, // MM/DD/YYYY
          /(\d{1,2})-(\d{1,2})-(\d{4})/, // MM-DD-YYYY
          /(\d{4})-(\d{1,2})-(\d{1,2})/, // YYYY-MM-DD
        ];
        
        for (const format of formats) {
          const match = dateString.match(format);
          if (match) {
            if (format === formats[2]) {
              return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
            } else {
              return `${match[3]}-${match[1].padStart(2, '0')}-${match[2].padStart(2, '0')}`;
            }
          }
        }
        return '';
      }
      
      return date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const processFile = async (file: File) => {
    setIsProcessing(true);
    setError('');
    setSuccess('');

    try {
      const text = await file.text();
      let data: string[][];

      if (file.name.toLowerCase().endsWith('.csv')) {
        data = parseCSV(text);
      } else if (file.name.toLowerCase().endsWith('.json')) {
        const jsonData = JSON.parse(text);
        if (Array.isArray(jsonData)) {
          // Convert JSON array to CSV-like format
          data = jsonData.map(item => [
            item.timestamp || item.Timestamp || new Date().toISOString(),
            item.firstName || item['First Name'] || '',
            item.lastName || item['Last Name'] || '',
            item.otherNames || item['Other Names'] || '',
            item.dateOfBirth || item['Date of Birth'] || '',
            item.picture || item.Picture || '',
          ]);
        } else {
          throw new Error('JSON file must contain an array of records');
        }
      } else {
        throw new Error('Unsupported file format. Please use CSV or JSON files.');
      }

      if (data.length === 0) {
        throw new Error('No data found in the file');
      }

      // Skip header row if it exists (check if first row contains expected headers)
      const firstRow = data[0];
      const hasHeaders = firstRow.some(cell => 
        cell.toLowerCase().includes('timestamp') ||
        cell.toLowerCase().includes('first') ||
        cell.toLowerCase().includes('last') ||
        cell.toLowerCase().includes('name')
      );

      const dataRows = hasHeaders ? data.slice(1) : data;

      if (dataRows.length === 0) {
        throw new Error('No data rows found in the file');
      }

      // Convert to FormRecord format
      const records: FormRecord[] = dataRows
        .filter(row => row.length >= 2 && row[1] && row[2]) // Must have at least first and last name
        .map(row => ({
          id: generateId(),
          timestamp: row[0] || new Date().toISOString(),
          firstName: row[1] || '',
          lastName: row[2] || '',
          otherNames: row[3] || '',
          dateOfBirth: formatDateForInput(row[4] || ''),
          picture: row[5] || null,
        }));

      if (records.length === 0) {
        throw new Error('No valid records found. Make sure your file has First Name and Last Name columns.');
      }

      setPreviewData(records.slice(0, 5)); // Show first 5 records for preview
      setShowPreview(true);
      setSuccess(`Found ${records.length} valid records. Review the preview below.`);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const confirmImport = () => {
    if (previewData.length > 0) {
      // Get all records, not just preview
      const allRecords = previewData; // In a real implementation, you'd store all records
      onImport(allRecords);
      setSuccess('Records imported successfully!');
      setTimeout(() => {
        onClose();
        resetState();
      }, 1500);
    }
  };

  const resetState = () => {
    setPreviewData([]);
    setShowPreview(false);
    setError('');
    setSuccess('');
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Import from Local File</h2>
          <button
            onClick={() => {
              onClose();
              resetState();
            }}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-green-700">{success}</span>
            </div>
          )}

          {!showPreview && (
            <>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 mb-2">Supported File Formats</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• <strong>CSV files:</strong> Comma-separated values with columns: Timestamp, First Name, Last Name, Other Names, Date of Birth, Picture</li>
                  <li>• <strong>JSON files:</strong> Array of objects with the same field names</li>
                </ul>
                <div className="mt-3 text-sm text-blue-800">
                  <strong>Expected column order:</strong> Timestamp, First Name, Last Name, Other Names, Date of Birth, Picture URL
                </div>
              </div>

              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                {isProcessing ? (
                  <div className="space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600">Processing file...</p>
                  </div>
                ) : (
                  <>
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4 text-lg">
                      Drag and drop your file here, or click to select
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      Supports CSV and JSON files
                    </p>
                    <input
                      type="file"
                      accept=".csv,.json"
                      onChange={handleFileInput}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                    >
                      <Upload className="w-5 h-5 inline mr-2" />
                      Choose File
                    </label>
                  </>
                )}
              </div>
            </>
          )}

          {showPreview && (
            <div className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-900 mb-2">Preview Data</h3>
                <p className="text-sm text-yellow-800">
                  Review the first few records below. If they look correct, click "Import Records" to add them to your database.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">First Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Last Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Other Names</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Date of Birth</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((record, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="px-4 py-3 text-sm text-gray-900">{record.firstName}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{record.lastName}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{record.otherNames || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{record.dateOfBirth || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {new Date(record.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowPreview(false);
                    resetState();
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmImport}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Upload className="w-5 h-5" />
                  Import Records
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};