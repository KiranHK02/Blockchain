import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const stats = [
    { number: '50+', label: 'Verified NGOs' },
    { number: '₹2M+', label: 'Total Donations' },
    { number: '1,000+', label: 'Happy Donors' },
    { number: '100%', label: 'Transparent' },
  ];

  const features = [
    {
      icon: '🔒',
      title: 'Blockchain Verified',
      description: 'Every NGO is verified on blockchain for complete transparency'
    },
    {
      icon: '📊',
      title: 'Real-time Tracking',
      description: 'Track your donations in real-time with blockchain technology'
    },
    {
      icon: '🌐',
      title: 'Global Reach',
      description: 'Support NGOs from anywhere in the world securely'
    },
    {
      icon: '💫',
      title: 'Zero Commission',
      description: '100% of your donation goes directly to the cause'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-blue-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Transparent{' '}
              <span className="text-primary-600">Blockchain</span>{' '}
              Donations
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Support verified NGOs with complete transparency. Every donation is recorded on blockchain, 
              ensuring your contribution reaches the right cause.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated && (
                <Link
                  to="/register/donor"
                  className="bg-primary-500 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-600 transition-colors shadow-lg"
                >
                  Start Donating
                </Link>
              )}
              <Link
                to="/campaigns"
                className="border-2 border-primary-500 text-primary-500 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary-500 hover:text-white transition-colors"
              >
                Browse Campaigns
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose BlockDonate?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We leverage blockchain technology to bring unprecedented transparency to charitable donations.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow">
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of donors who trust BlockDonate for transparent, secure giving.
          </p>
          <Link
            to={isAuthenticated ? "/campaigns" : "/register/donor"}
            className="bg-white text-primary-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
          >
            {isAuthenticated ? 'Browse Campaigns' : 'Get Started Today'}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;