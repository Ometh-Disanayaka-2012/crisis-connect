import React, { useState } from 'react';
import './App.css'; // <-- must be imported
import { AlertTriangle, MapPin, Users, Package, Phone, Radio, Shield, Menu, X } from 'lucide-react';

// ============= CONSTANTS =============
const INITIAL_HELP_REQUESTS = [
  { id: 1, type: 'medical', location: 'Downtown District', priority: 'high', time: '5 min ago', status: 'pending' },
  { id: 2, type: 'food', location: 'Riverside Area', priority: 'medium', time: '12 min ago', status: 'pending' },
  { id: 3, type: 'shelter', location: 'North Quarter', priority: 'high', time: '18 min ago', status: 'in-progress' },
];

const EMERGENCY_CONTACTS = [
  { name: 'Emergency Services', number: '911', icon: '🚨' },
  { name: 'Disaster Hotline', number: '1-800-HELP', icon: '☎️' },
  { name: 'Red Cross', number: '1-800-733-2767', icon: '➕' },
  { name: 'Local Coordinator', number: '555-0123', icon: '👤' }
];

const SHELTERS = [
  { name: 'Central Community Center', capacity: 45 },
  { name: 'Riverside High School', capacity: 78 },
  { name: 'North District Hall', capacity: 32 }
];

const SUPPLIES = [
  { name: 'Water (bottles)', icon: '💧', count: 5240 },
  { name: 'Meal Kits', icon: '🍽️', count: 1890 },
  { name: 'Medical Kits', icon: '🏥', count: 340 }
];

// ============= HELPER FUNCTIONS =============
const getPriorityColor = (priority) => {
  switch(priority) {
    case 'high': return 'bg-red-100 text-red-800 border-red-300';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'low': return 'bg-green-100 text-green-800 border-green-300';
    default: return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

const getTypeIcon = (type) => {
  const icons = {
    medical: '🏥',
    food: '🍽️',
    shelter: '🏠',
    water: '💧',
    evacuation: '🚨'
  };
  return icons[type] || '❓';
};

// ============= REUSABLE COMPONENTS =============

const StatsCard = ({ title, value, icon: Icon, color }) => (
  <div className={`bg-white p-6 rounded-lg shadow border-l-4 border-${color}-500`}>
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-gray-600 font-semibold">{title}</h3>
      <Icon className={`text-${color}-500`} />
    </div>
    <p className="text-3xl font-bold text-gray-800">{value}</p>
  </div>
);

const HelpRequestCard = ({ request, userRole, onRespond }) => (
  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
    <div className="flex items-center gap-3">
      <span className="text-2xl">{getTypeIcon(request.type)}</span>
      <div>
        <p className="font-semibold text-gray-800 capitalize">{request.type} Needed</p>
        <p className="text-sm text-gray-600 flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          {request.location} • {request.time}
        </p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(request.priority)}`}>
        {request.priority.toUpperCase()}
      </span>
      {userRole === 'volunteer' && request.status === 'pending' && (
        <button 
          onClick={() => onRespond(request.id)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
        >
          Respond
        </button>
      )}
    </div>
  </div>
);

const AlertBanner = () => (
  <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-lg shadow-lg">
    <div className="flex items-start justify-between">
      <div>
        <h2 className="text-2xl font-bold mb-2">Active Emergency Alert</h2>
        <p className="text-red-100 mb-4">Severe flooding in coastal areas. Evacuate immediately if instructed.</p>
        <div className="flex gap-3">
          <button className="bg-white text-red-600 px-4 py-2 rounded-lg font-semibold hover:bg-red-50 transition">
            View Evacuation Routes
          </button>
          <button className="bg-red-800 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-900 transition">
            Mark Myself Safe
          </button>
        </div>
      </div>
      <Radio className="w-12 h-12 animate-pulse" />
    </div>
  </div>
);

const EmergencyContactCard = ({ contact }) => (
  <button className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition w-full">
    <div className="flex items-center gap-3">
      <span className="text-2xl">{contact.icon}</span>
      <div className="text-left">
        <p className="font-semibold text-gray-800">{contact.name}</p>
        <p className="text-sm text-gray-600">{contact.number}</p>
      </div>
    </div>
    <Phone className="text-green-600" />
  </button>
);

// ============= FEATURE COMPONENTS =============

const Dashboard = ({ helpRequests, userRole, onRespond }) => {
  const pendingRequests = helpRequests.filter(r => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      <AlertBanner />

      <div className="grid md:grid-cols-3 gap-4">
        <StatsCard title="Active Requests" value={pendingRequests} icon={AlertTriangle} color="red" />
        <StatsCard title="Volunteers Active" value="47" icon={Users} color="blue" />
        <StatsCard title="Open Shelters" value="12" icon={Shield} color="green" />
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-bold mb-4 text-gray-800">Recent Help Requests</h3>
        <div className="space-y-3">
          {helpRequests.slice(0, 5).map(request => (
            <HelpRequestCard 
              key={request.id} 
              request={request} 
              userRole={userRole}
              onRespond={onRespond}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const SOSForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    needType: 'medical',
    description: '',
    location: ''
  });

  const handleSubmit = () => {
    onSubmit(formData);
    setFormData({ needType: 'medical', description: '', location: '' });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <div className="text-center mb-6">
          <div className="bg-red-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Emergency SOS</h2>
          <p className="text-gray-600">Submit your emergency request and we'll connect you with help immediately</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type of Help Needed</label>
            <select 
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              value={formData.needType}
              onChange={(e) => setFormData({...formData, needType: e.target.value})}
            >
              <option value="medical">🏥 Medical Emergency</option>
              <option value="food">🍽️ Food & Water</option>
              <option value="shelter">🏠 Shelter Needed</option>
              <option value="evacuation">🚨 Evacuation Assistance</option>
              <option value="rescue">🆘 Rescue Required</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Location (Optional)</label>
            <input
              type="text"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter your location or use GPS"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Details</label>
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              rows="4"
              placeholder="Describe your situation, number of people, special needs..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-red-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-red-700 transition shadow-lg"
          >
            🚨 SEND EMERGENCY REQUEST
          </button>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Emergency Contacts:</strong> Fire: 911 | Police: 911 | Medical: 911
          </p>
        </div>
      </div>
    </div>
  );
};

const MapView = () => (
  <div className="bg-white p-6 rounded-lg shadow">
    <h2 className="text-2xl font-bold mb-4 text-gray-800">Live Disaster Map</h2>
    <div className="bg-gradient-to-br from-blue-100 to-green-100 h-96 rounded-lg flex items-center justify-center border-2 border-gray-300">
      <div className="text-center">
        <MapPin className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <p className="text-gray-600 font-semibold">Interactive Map View</p>
        <p className="text-sm text-gray-500 mt-2">Showing help requests, shelters, and evacuation routes</p>
      </div>
    </div>
    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
        <span>High Priority</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
        <span>Shelters</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
        <span>Resources</span>
      </div>
      <div className="flex items-center gap-2 text-sm">
        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
        <span>Volunteers</span>
      </div>
    </div>
  </div>
);

const ResourcesPanel = () => (
  <div className="space-y-6">
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
        <Package className="text-blue-600" />
        Available Resources
      </h2>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 border rounded-lg">
          <h3 className="font-bold text-lg mb-2">Emergency Shelters</h3>
          <ul className="space-y-2 text-sm">
            {SHELTERS.map((shelter, idx) => (
              <li key={idx} className="flex justify-between">
                <span>📍 {shelter.name}</span>
                <span className={`font-semibold ${shelter.capacity > 70 ? 'text-yellow-600' : 'text-green-600'}`}>
                  Capacity: {shelter.capacity}%
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 border rounded-lg">
          <h3 className="font-bold text-lg mb-2">Supply Distribution</h3>
          <ul className="space-y-2 text-sm">
            {SUPPLIES.map((supply, idx) => (
              <li key={idx} className="flex justify-between">
                <span>{supply.icon} {supply.name}</span>
                <span className="font-semibold">{supply.count.toLocaleString()} available</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-xl font-bold mb-4 text-gray-800">Emergency Contacts</h3>
      <div className="grid md:grid-cols-2 gap-3">
        {EMERGENCY_CONTACTS.map((contact, idx) => (
          <EmergencyContactCard key={idx} contact={contact} />
        ))}
      </div>
    </div>
  </div>
);

// ============= LAYOUT COMPONENTS =============

const Header = ({ activeTab, setActiveTab, userRole, setUserRole, showMobileMenu, setShowMobileMenu }) => (
  <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
    <div className="container mx-auto px-4 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8" />
          <h1 className="text-2xl font-bold">CrisisConnect</h1>
        </div>
        
        <nav className="hidden md:flex gap-6">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'dashboard' ? 'bg-blue-800' : 'hover:bg-blue-500'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('sos')} 
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'sos' ? 'bg-blue-800' : 'hover:bg-blue-500'}`}
          >
            🚨 SOS
          </button>
          <button 
            onClick={() => setActiveTab('map')} 
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'map' ? 'bg-blue-800' : 'hover:bg-blue-500'}`}
          >
            Map
          </button>
          <button 
            onClick={() => setActiveTab('resources')} 
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'resources' ? 'bg-blue-800' : 'hover:bg-blue-500'}`}
          >
            Resources
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <select 
            className="bg-blue-800 text-white px-3 py-2 rounded-lg text-sm border-none"
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
          >
            <option value="affected">I Need Help</option>
            <option value="volunteer">I'm a Volunteer</option>
            <option value="responder">Emergency Responder</option>
          </select>
          
          <button 
            className="md:hidden"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            {showMobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {showMobileMenu && (
        <nav className="md:hidden mt-4 space-y-2">
          <button 
            onClick={() => { setActiveTab('dashboard'); setShowMobileMenu(false); }} 
            className="block w-full text-left px-4 py-2 rounded-lg bg-blue-800"
          >
            Dashboard
          </button>
          <button 
            onClick={() => { setActiveTab('sos'); setShowMobileMenu(false); }} 
            className="block w-full text-left px-4 py-2 rounded-lg hover:bg-blue-500"
          >
            🚨 SOS
          </button>
          <button 
            onClick={() => { setActiveTab('map'); setShowMobileMenu(false); }} 
            className="block w-full text-left px-4 py-2 rounded-lg hover:bg-blue-500"
          >
            Map
          </button>
          <button 
            onClick={() => { setActiveTab('resources'); setShowMobileMenu(false); }} 
            className="block w-full text-left px-4 py-2 rounded-lg hover:bg-blue-500"
          >
            Resources
          </button>
        </nav>
      )}
    </div>
  </header>
);

const Footer = () => (
  <footer className="bg-gray-800 text-white py-6 mt-12">
    <div className="container mx-auto px-4 text-center">
      <p className="text-sm">© 2024 CrisisConnect • Saving Lives Through Connected Communities</p>
      <p className="text-xs text-gray-400 mt-2">In partnership with local emergency services</p>
    </div>
  </footer>
);

// ============= MAIN APP COMPONENT =============

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [helpRequests, setHelpRequests] = useState(INITIAL_HELP_REQUESTS);
  const [userRole, setUserRole] = useState('affected');

  const handleSOSSubmit = (formData) => {
    const newRequest = {
      id: helpRequests.length + 1,
      type: formData.needType,
      location: formData.location || 'Current Location',
      priority: 'high',
      time: 'Just now',
      status: 'pending'
    };
    setHelpRequests([newRequest, ...helpRequests]);
    alert('Emergency request sent! Help is on the way.');
    setActiveTab('dashboard');
  };

  const handleRespond = (requestId) => {
    setHelpRequests(helpRequests.map(req => 
      req.id === requestId ? { ...req, status: 'in-progress' } : req
    ));
    alert('You are now assigned to this request. Stay safe!');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        showMobileMenu={showMobileMenu}
        setShowMobileMenu={setShowMobileMenu}
      />

      <main className="container mx-auto px-4 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard 
            helpRequests={helpRequests} 
            userRole={userRole}
            onRespond={handleRespond}
          />
        )}
        {activeTab === 'sos' && <SOSForm onSubmit={handleSOSSubmit} />}
        {activeTab === 'map' && <MapView />}
        {activeTab === 'resources' && <ResourcesPanel />}
      </main>

      <Footer />
    </div>
  );
}