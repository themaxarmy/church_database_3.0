import React from 'react';
import { X, Shield, Clock, FileText, AlertTriangle, CheckCircle, Users, Database } from 'lucide-react';

interface DeletionGuidelinesProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeletionGuidelines: React.FC<DeletionGuidelinesProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Data Deletion Guidelines & Best Practices</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Legal Compliance Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">Legal Compliance Requirements</h3>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-red-800 font-medium mb-2">
                    Critical: Always ensure compliance with applicable data protection laws
                  </p>
                  <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
                    <li><strong>GDPR (EU):</strong> Right to erasure ("right to be forgotten")</li>
                    <li><strong>CCPA (California):</strong> Right to delete personal information</li>
                    <li><strong>PIPEDA (Canada):</strong> Data retention and disposal requirements</li>
                    <li><strong>Local Laws:</strong> Check your jurisdiction's specific requirements</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* When to Delete Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-orange-600" />
              <h3 className="text-lg font-semibold text-gray-900">When Records Should Be Deleted</h3>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Valid Reasons to Delete
                </h4>
                <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
                  <li>User requests deletion (right to erasure)</li>
                  <li>Data retention period has expired</li>
                  <li>Purpose for collection no longer exists</li>
                  <li>Consent has been withdrawn</li>
                  <li>Data was collected unlawfully</li>
                  <li>Duplicate or erroneous entries</li>
                </ul>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                  <X className="w-4 h-4" />
                  When NOT to Delete
                </h4>
                <ul className="text-sm text-red-800 space-y-1 list-disc list-inside">
                  <li>Legal hold or litigation requirements</li>
                  <li>Regulatory compliance obligations</li>
                  <li>Active business relationship exists</li>
                  <li>Financial/tax record requirements</li>
                  <li>Security incident investigation</li>
                  <li>Without proper authorization</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Best Practices Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Deletion Best Practices</h3>
            </div>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-3">Before Deletion Checklist</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-blue-800 mb-2">Verification Steps:</h5>
                    <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                      <li>Verify identity of deletion requester</li>
                      <li>Check for legal holds or compliance requirements</li>
                      <li>Review data retention policies</li>
                      <li>Confirm no active business processes depend on data</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-blue-800 mb-2">Documentation:</h5>
                    <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                      <li>Log deletion requests and approvals</li>
                      <li>Record reason for deletion</li>
                      <li>Document who authorized the deletion</li>
                      <li>Maintain audit trail for compliance</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-semibold text-purple-900 mb-3">Technical Implementation</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-purple-800 mb-2">Secure Deletion:</h5>
                    <ul className="text-sm text-purple-700 space-y-1 list-disc list-inside">
                      <li>Use secure deletion methods (not just "delete")</li>
                      <li>Remove from all systems and backups</li>
                      <li>Clear cached data and temporary files</li>
                      <li>Verify complete removal</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-purple-800 mb-2">Alternative Approaches:</h5>
                    <ul className="text-sm text-purple-700 space-y-1 list-disc list-inside">
                      <li>Anonymization instead of deletion</li>
                      <li>Pseudonymization for research purposes</li>
                      <li>Data archival with restricted access</li>
                      <li>Soft delete with recovery period</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Data Retention Guidelines */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Database className="w-5 h-5 text-teal-600" />
              <h3 className="text-lg font-semibold text-gray-900">Data Retention Guidelines</h3>
            </div>
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-semibold text-teal-900 mb-2">Personal Data</h4>
                  <ul className="text-sm text-teal-800 space-y-1">
                    <li>• Keep only as long as necessary</li>
                    <li>• Review retention periods regularly</li>
                    <li>• Delete when purpose fulfilled</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-teal-900 mb-2">Business Records</h4>
                  <ul className="text-sm text-teal-800 space-y-1">
                    <li>• Follow industry standards</li>
                    <li>• Consider tax requirements</li>
                    <li>• Maintain for audit purposes</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-teal-900 mb-2">Legal Requirements</h4>
                  <ul className="text-sm text-teal-800 space-y-1">
                    <li>• Comply with local laws</li>
                    <li>• Consider statute of limitations</li>
                    <li>• Document retention decisions</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Process Workflow */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-900">Recommended Deletion Process</h3>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h4 className="font-medium text-indigo-900">Request Assessment</h4>
                    <p className="text-sm text-indigo-800">Evaluate the deletion request against legal and business requirements</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h4 className="font-medium text-indigo-900">Authorization</h4>
                    <p className="text-sm text-indigo-800">Obtain proper approval from authorized personnel or data protection officer</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h4 className="font-medium text-indigo-900">Secure Deletion</h4>
                    <p className="text-sm text-indigo-800">Execute deletion across all systems, including backups and cached data</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                  <div>
                    <h4 className="font-medium text-indigo-900">Verification & Documentation</h4>
                    <p className="text-sm text-indigo-800">Confirm complete removal and document the deletion for audit purposes</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Warning Footer */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-yellow-800 font-medium mb-1">
                  Important Disclaimer
                </p>
                <p className="text-sm text-yellow-700">
                  This guidance is for informational purposes only and does not constitute legal advice. 
                  Always consult with legal counsel and data protection experts to ensure compliance 
                  with applicable laws and regulations in your jurisdiction.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            I Understand - Close Guidelines
          </button>
        </div>
      </div>
    </div>
  );
};