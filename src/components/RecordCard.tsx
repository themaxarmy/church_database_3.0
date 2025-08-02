import React, { useState } from 'react';
import { Calendar, User, Trash2, Edit3, MoreVertical, X, MapPin, Phone, Mail, Eye } from 'lucide-react';
import type { FormRecord } from '../types';
import { convertGoogleDriveUrl, handleImageError } from '../utils/imageUtils';

interface RecordCardProps {
  record: FormRecord;
  onDelete: (id: string) => void;
  onEdit?: (record: FormRecord) => void;
}

export const RecordCard: React.FC<RecordCardProps> = ({ record, onDelete, onEdit }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showExpanded, setShowExpanded] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getInitials = () => {
    return `${record.firstName.charAt(0)}${record.lastName.charAt(0)}`.toUpperCase();
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleDelete = () => {
    onDelete(record.id);
    setShowDeleteConfirm(false);
    setShowMenu(false);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't expand if clicking on menu or buttons
    if ((e.target as HTMLElement).closest('.action-menu') || 
        (e.target as HTMLElement).closest('button')) {
      return;
    }
    setShowExpanded(true);
  };

  const getImageSrc = (picture: string | null) => {
    if (!picture) return null;
    return convertGoogleDriveUrl(picture);
  };

  return (
    <>
      <div 
        className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group relative cursor-pointer"
        onClick={handleCardClick}
      >
        {/* Action Menu */}
        <div className="absolute top-4 right-4 z-10 action-menu">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[120px]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowExpanded(true);
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(record);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit
                </button>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(true);
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Expand indicator */}
        <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="p-1 bg-blue-100 rounded-full">
            <Eye className="w-3 h-3 text-blue-600" />
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              {record.picture ? (
                <img
                  src={getImageSrc(record.picture)}
                  alt={`${record.firstName} ${record.lastName}`}
                  className="w-16 h-16 rounded-full object-cover border-4 border-gray-100 group-hover:border-blue-200 transition-colors"
                  onError={handleImageError}
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white font-bold text-lg border-4 border-gray-100 group-hover:border-blue-200 transition-colors">
                  {getInitials()}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                {record.firstName} {record.lastName}
              </h3>
              {record.otherNames && (
                <p className="text-gray-600 text-sm mt-1">
                  Also known as: {record.otherNames}
                </p>
              )}
              
              <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Born {formatDate(record.dateOfBirth)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>Added {formatTimestamp(record.timestamp)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 px-6 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Record ID: {record.id.substring(0, 8)}... • Click to view details
          </p>
        </div>

        {/* Click outside to close menu */}
        {showMenu && (
          <div
            className="fixed inset-0 z-0"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(false);
            }}
          />
        )}
      </div>

      {/* Expanded View Modal */}
      {showExpanded && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200">
              <button
                onClick={() => setShowExpanded(false)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
              
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  {record.picture ? (
                    <img
                      src={getImageSrc(record.picture)}
                      alt={`${record.firstName} ${record.lastName}`}
                      className="w-24 h-24 rounded-full object-cover border-4 border-blue-100 shadow-lg"
                      onError={handleImageError}
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white font-bold text-2xl border-4 border-blue-100 shadow-lg">
                      {getInitials()}
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {record.firstName} {record.lastName}
                  </h2>
                  {record.otherNames && (
                    <p className="text-lg text-gray-600 mb-3">
                      Also known as: <span className="font-medium">{record.otherNames}</span>
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full w-fit">
                    <User className="w-4 h-4" />
                    <span>Age: {calculateAge(record.dateOfBirth)} years old</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Personal Information */}
              <section>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="text-sm font-medium text-gray-600">First Name</label>
                    <p className="text-lg font-semibold text-gray-900">{record.firstName}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="text-sm font-medium text-gray-600">Last Name</label>
                    <p className="text-lg font-semibold text-gray-900">{record.lastName}</p>
                  </div>
                  {record.otherNames && (
                    <div className="bg-gray-50 rounded-lg p-4 md:col-span-2">
                      <label className="text-sm font-medium text-gray-600">Other Names</label>
                      <p className="text-lg font-semibold text-gray-900">{record.otherNames}</p>
                    </div>
                  )}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="text-sm font-medium text-gray-600">Date of Birth</label>
                    <p className="text-lg font-semibold text-gray-900">{formatDate(record.dateOfBirth)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="text-sm font-medium text-gray-600">Age</label>
                    <p className="text-lg font-semibold text-gray-900">{calculateAge(record.dateOfBirth)} years</p>
                  </div>
                </div>
              </section>

              {/* Record Information */}
              <section>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-green-600" />
                  Record Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="text-sm font-medium text-gray-600">Record ID</label>
                    <p className="text-sm font-mono text-gray-900 break-all">{record.id}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <label className="text-sm font-medium text-gray-600">Created</label>
                    <p className="text-sm text-gray-900">{formatTimestamp(record.timestamp)}</p>
                  </div>
                </div>
              </section>

              {/* Picture Section */}
              {record.picture && (
                <section>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Picture</h3>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <img
                      src={getImageSrc(record.picture)}
                      alt={`${record.firstName} ${record.lastName}`}
                      className="max-w-full max-h-64 mx-auto rounded-lg shadow-md object-contain"
                      onError={handleImageError}
                    />
                    {/* <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> If the image doesn't load, ensure the Google Drive link is publicly accessible 
                        (shared with "Anyone with the link can view").
                      </p>
                    </div> */}
                  </div>
                </section>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                {onEdit && (
                  <button
                    onClick={() => {
                      onEdit(record);
                      setShowExpanded(false);
                    }}
                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit3 className="w-5 h-5" />
                    Edit Record
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowExpanded(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-5 h-5" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-full">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Delete Record</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the record for{' '}
              <span className="font-semibold">{record.firstName} {record.lastName}</span>?
              This action cannot be undone.
            </p>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Data Protection Notice:</strong> Ensure you have proper authorization 
                and comply with data protection regulations (GDPR, CCPA, etc.) before deleting 
                personal information.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};