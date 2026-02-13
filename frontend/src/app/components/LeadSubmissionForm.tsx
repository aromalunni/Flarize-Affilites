'use client';

import { useState } from 'react';
import { leadsAPI } from '@/lib/api';
import { User, Phone, MapPin, Building, FileText, AlertCircle, CheckCircle } from 'lucide-react';

interface LeadFormProps {
  onSuccess: () => void;
}

export default function LeadSubmissionForm({ onSuccess }: LeadFormProps) {
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_mobile: '',
    location: '',
    district: '',
    property_type: 'Home',
    eb_bill_range: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const keralaDistricts = [
    'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam',
    'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram',
    'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'
  ];

  const ebBillRanges = [
    'Below ₹1000', '₹1000 - ₹2000', '₹2000 - ₹3000', 
    '₹3000 - ₹5000', '₹5000 - ₹10000', 'Above ₹10000'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validation
    if (!formData.customer_mobile.match(/^[6-9]\d{9}$/)) {
      setError('Please enter a valid 10-digit mobile number starting with 6-9');
      return;
    }

    setLoading(true);

    try {
      await leadsAPI.submit(formData);
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        // Reset form
        setFormData({
          customer_name: '',
          customer_mobile: '',
          location: '',
          district: '',
          property_type: 'Home',
          eb_bill_range: '',
          notes: '',
        });
        setSuccess(false);
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit lead. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <h2 className="text-2xl font-bold text-navy mb-6">Submit New Lead</h2>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6 rounded">
          <div className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-green-700 text-sm font-semibold">Lead submitted successfully! 🎉</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Name */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <User className="w-4 h-4 inline mr-1" />
            Customer Name *
          </label>
          <input
            type="text"
            name="customer_name"
            value={formData.customer_name}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none transition"
            placeholder="Enter customer's full name"
          />
        </div>

        {/* Mobile Number */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Phone className="w-4 h-4 inline mr-1" />
            Mobile Number *
          </label>
          <input
            type="tel"
            name="customer_mobile"
            value={formData.customer_mobile}
            onChange={handleChange}
            required
            maxLength={10}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none transition"
            placeholder="98765 43210"
          />
          <p className="text-xs text-gray-500 mt-1">10-digit mobile number starting with 6-9</p>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <MapPin className="w-4 h-4 inline mr-1" />
            Location *
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none transition"
            placeholder="Area, Street, Landmark"
          />
        </div>

        {/* District */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            District (Kerala) *
          </label>
          <select
            name="district"
            value={formData.district}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none transition"
          >
            <option value="">Select district</option>
            {keralaDistricts.map(district => (
              <option key={district} value={district}>{district}</option>
            ))}
          </select>
        </div>

        {/* Property Type */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Building className="w-4 h-4 inline mr-1" />
            Property Type *
          </label>
          <div className="grid grid-cols-3 gap-4">
            {['Home', 'Shop', 'Factory'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, property_type: type })}
                className={`py-3 px-4 rounded-lg font-semibold transition ${
                  formData.property_type === type
                    ? 'bg-orange text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* EB Bill Range */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Monthly EB Bill Range (Optional)
          </label>
          <select
            name="eb_bill_range"
            value={formData.eb_bill_range}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none transition"
          >
            <option value="">Select range</option>
            {ebBillRanges.map(range => (
              <option key={range} value={range}>{range}</option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Additional Notes (Optional)
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange focus:outline-none transition"
            placeholder="Any additional information about the customer or property..."
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange text-white py-4 rounded-lg font-bold text-lg hover:bg-orange/90 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : 'Submit Lead'}
        </button>

        <div className="mt-4 bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">
            ℹ️ <strong>Important:</strong> Make sure mobile number is correct. Duplicate numbers will be rejected automatically.
          </p>
        </div>
      </form>
    </div>
  );
}
