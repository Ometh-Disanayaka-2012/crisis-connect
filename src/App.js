import React, { useEffect, useState } from 'react';
import './App.css';
import {
  AlertTriangle,
  MapPin,
  Users,
  Phone
} from 'lucide-react';

import {
  addHelpRequest,
  subscribeToHelpRequests,
  updateHelpRequestStatus,
  registerVolunteer,
  subscribeToVolunteers
} from './firebase';

// ================= COMPONENTS =================

const HelpRequestCard = ({ request, userRole, onRespond }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-5 mb-4 border">
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle className="text-red-600" />
        <h3 className="font-bold text-lg">{request.type}</h3>
      </div>

      <p className="text-gray-700 mb-2">{request.description}</p>

      <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
        <MapPin size={16} /> {request.location}
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
        <Phone size={16} /> {request.contact}
      </div>

      <span className="inline-block mb-3 px-3 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
        Status: {request.status}
      </span>

      {userRole === 'volunteer' && request.status === 'pending' && (
        <button
          disabled={!request.canRespond}
          onClick={() => onRespond(request.id)}
          className={`w-full py-2 rounded-lg font-bold text-white transition ${
            request.canRespond
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          Respond
        </button>
      )}
    </div>
  );
};

// ================= VOLUNTEER FORM =================

const VolunteerForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name || !formData.phone) {
      alert("Please fill in your name and phone!");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      alert("✅ Volunteer registered successfully!");
      setFormData({ name: '', phone: '', location: '' });
    } catch (err) {
      alert("❌ Registration failed. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mb-6 bg-yellow-100 border border-yellow-300 p-4 rounded-lg max-w-md mx-auto text-center">
      <h2 className="font-bold text-lg mb-3">Register as Volunteer</h2>

      <input
        type="text"
        placeholder="Full Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        className="w-full mb-3 border p-2 rounded"
        disabled={isSubmitting}
      />

      <input
        type="text"
        placeholder="Phone Number"
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        className="w-full mb-3 border p-2 rounded"
        disabled={isSubmitting}
      />

      <input
        type="text"
        placeholder="Location (optional)"
        value={formData.location}
        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
        className="w-full mb-3 border p-2 rounded"
        disabled={isSubmitting}
      />

      <button
        onClick={handleSubmit}
        className="w-full bg-green-600 text-white py-2 rounded-lg font-bold hover:bg-green-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Registering..." : "Register"}
      </button>
    </div>
  );
};

// ================= MAIN APP =================

export default function App() {
  const [helpRequests, setHelpRequests] = useState([]);
  const [userRole, setUserRole] = useState('affected');
  const [loading, setLoading] = useState(true);

  const [volunteers, setVolunteers] = useState([]);
  const [isVolunteerRegistered, setIsVolunteerRegistered] = useState(false);

  const [formData, setFormData] = useState({
    type: '',
    description: '',
    location: '',
    contact: ''
  });

  // ================= FIREBASE LISTENERS =================

  useEffect(() => {
    const unsub = subscribeToHelpRequests((data) => {
      setHelpRequests(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeToVolunteers((data) => {
      setVolunteers(data);
      // Check if current user is already registered (demo logic)
      setIsVolunteerRegistered(data.length > 0);
    });
    return () => unsub();
  }, []);

  // ================= HANDLERS =================

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    await addHelpRequest({
      ...formData,
      status: 'pending'
    });
    setFormData({ type: '', description: '', location: '', contact: '' });
    alert('✅ Help request submitted');
  };

  const handleRespond = async (id) => {
    await updateHelpRequestStatus(id, 'responded');
    alert('🟢 You have responded to this request');
  };

  const handleVolunteerRegister = async (data) => {
    try {
      await registerVolunteer({
        name: data.name,
        phone: data.phone,
        location: data.location,
        role: 'volunteer'
      });
      setIsVolunteerRegistered(true);
    } catch (err) {
      console.error(err);
      alert('❌ Registration failed');
    }
  };

  // ================= UI =================

  if (loading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <header className="max-w-4xl mx-auto mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Users /> Crisis Connect
        </h1>

        <select
          value={userRole}
          onChange={(e) => setUserRole(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value="affected">I need help</option>
          <option value="volunteer">I'm a volunteer</option>
        </select>
      </header>

      <main className="max-w-4xl mx-auto">
        {userRole === 'volunteer' && !isVolunteerRegistered && (
          <VolunteerForm onSubmit={handleVolunteerRegister} />
        )}

        {userRole === 'affected' && (
          <form
            onSubmit={handleSubmitRequest}
            className="bg-white p-5 rounded-xl shadow mb-6"
          >
            <h2 className="font-bold text-lg mb-4">Request Help</h2>

            <input
              className="w-full mb-3 border p-2 rounded"
              placeholder="Emergency type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              required
            />

            <textarea
              className="w-full mb-3 border p-2 rounded"
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />

            <input
              className="w-full mb-3 border p-2 rounded"
              placeholder="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />

            <input
              className="w-full mb-3 border p-2 rounded"
              placeholder="Contact number"
              value={formData.contact}
              onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              required
            />

            <button className="w-full bg-red-600 text-white py-2 rounded-lg font-bold">
              Submit Request
            </button>
          </form>
        )}

        <section>
          <h2 className="font-bold text-xl mb-4">Live Help Requests</h2>

          {helpRequests.map((req) => (
            <HelpRequestCard
              key={req.id}
              request={{ ...req, canRespond: isVolunteerRegistered }}
              userRole={userRole}
              onRespond={handleRespond}
            />
          ))}
        </section>
      </main>
    </div>
  );
}
