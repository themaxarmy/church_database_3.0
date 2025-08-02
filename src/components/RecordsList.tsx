import React, { useState, useMemo } from 'react';
import { RecordCard } from './RecordCard';
import { SearchBar } from './SearchBar';
// import { DeletionGuidelines } from './DeletionGuidelines';
// import { DeletionGuidelines } from './DeletionGuidelines';
import type { FormRecord, SearchFilters } from '../types';
import { FileText, Users, AlertTriangle } from 'lucide-react';

interface RecordsListProps {
  records: FormRecord[];
  onDeleteRecord: (id: string) => void;
}

export const RecordsList: React.FC<RecordsListProps> = ({ records, onDeleteRecord }) => {
  const [filters, setFilters] = useState<SearchFilters>({ query: '' });
  // const [showGuidelines, setShowGuidelines] = useState(false);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesQuery = !filters.query || 
        record.firstName.toLowerCase().includes(filters.query.toLowerCase()) ||
        record.lastName.toLowerCase().includes(filters.query.toLowerCase()) ||
        record.otherNames.toLowerCase().includes(filters.query.toLowerCase());

      const matchesDateFrom = !filters.dateFrom || 
        new Date(record.dateOfBirth) >= new Date(filters.dateFrom);

      const matchesDateTo = !filters.dateTo || 
        new Date(record.dateOfBirth) <= new Date(filters.dateTo);

      return matchesQuery && matchesDateFrom && matchesDateTo;
    });
  }, [records, filters]);

  const handleExport = () => {
    const csvContent = [
      ['Timestamp', 'First Name', 'Last Name', 'Other Names', 'Date of Birth'],
      ...filteredRecords.map(record => [
        record.timestamp,
        record.firstName,
        record.lastName,
        record.otherNames,
        record.dateOfBirth,
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `form-records-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (records.length === 0) {
    return (
      <div className="text-center py-16">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Records Yet</h3>
        <p className="text-gray-500">
          Start by adding your first record using the form above.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Data Management Guidelines Banner */}
      {/* <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-amber-900 mb-1">Data Management & Privacy</h3>
            <p className="text-sm text-amber-800 mb-3">
              When managing user records, ensure compliance with data protection regulations 
              and follow best practices for data retention and deletion.
            </p>
            <button
              onClick={() => setShowGuidelines(true)}
              className="text-sm font-medium text-amber-700 hover:text-amber-800 underline"
            >
              View Deletion Guidelines & Best Practices
            </button>
          </div>
        </div>
      </div> */}

      <SearchBar
        filters={filters}
        onFiltersChange={setFilters}
        onExport={handleExport}
        recordCount={filteredRecords.length}
      />

      {filteredRecords.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No Records Found</h3>
          <p className="text-gray-500">
            Try adjusting your search criteria or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecords.map((record) => (
            <RecordCard 
              key={record.id} 
              record={record} 
              onDelete={onDeleteRecord}
            />
          ))}
        </div>
      )}

      {/* Deletion Guidelines Modal */}
      {/* <DeletionGuidelines
        isOpen={showGuidelines}
        onClose={() => setShowGuidelines(false)}
      /> */}
    </div>
  );
};