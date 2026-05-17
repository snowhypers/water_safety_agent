/**
 * LocationForm Component
 * 
 * Input form with state/city dropdowns, text inputs, and action buttons.
 * City dropdown dynamically updates based on selected state.
 */

import { useState } from 'react';
import indianLocations from '../data/indianLocations';

export default function LocationForm({ onSubmit, loading, hasResults }) {
  const [formData, setFormData] = useState({
    state: '',
    city: '',
    district: '',
    village: '',
    pinCode: '',
    specificLocation: ''
  });

  const states = Object.keys(indianLocations).sort();
  const cities = formData.state ? indianLocations[formData.state] || [] : [];

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset city when state changes
      ...(name === 'state' ? { city: '' } : {})
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!formData.state) return;
    onSubmit(formData);
  }

  const isValid = formData.state;

  return (
    <div className="form-card">
      <h2>📍 Enter Location Details</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          {/* State Dropdown */}
          <div className="form-group">
            <label htmlFor="state">State / UT *</label>
            <select
              id="state"
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
            >
              <option value="">Select State</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* City Dropdown (Optional) */}
          <div className="form-group">
            <label htmlFor="city">City</label>
            <select
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              disabled={!formData.state}
            >
              <option value="">
                {formData.state ? 'Select City (optional)' : 'Select state first'}
              </option>
              {cities.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div className="form-group">
            <label htmlFor="district">District</label>
            <input
              id="district"
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              placeholder="e.g. Bengaluru Urban"
            />
          </div>

          {/* Village */}
          <div className="form-group">
            <label htmlFor="village">Village</label>
            <input
              id="village"
              type="text"
              name="village"
              value={formData.village}
              onChange={handleChange}
              placeholder="e.g. Whitefield"
            />
          </div>

          {/* PIN Code */}
          <div className="form-group">
            <label htmlFor="pinCode">PIN Code</label>
            <input
              id="pinCode"
              type="text"
              name="pinCode"
              value={formData.pinCode}
              onChange={handleChange}
              placeholder="e.g. 560001"
              maxLength={6}
              pattern="[0-9]*"
            />
          </div>

          {/* Specific Location */}
          <div className="form-group">
            <label htmlFor="specificLocation">Specific Location</label>
            <input
              id="specificLocation"
              type="text"
              name="specificLocation"
              value={formData.specificLocation}
              onChange={handleChange}
              placeholder="e.g. Koramangala"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="button-group">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isValid || loading}
          >
            {loading ? '⏳ Processing...' : '🚀 Run Drinking Water Filtration Agent'}
          </button>
        </div>
      </form>
    </div>
  );
}
