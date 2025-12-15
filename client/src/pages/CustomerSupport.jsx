import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Mail, MessageCircle, FileText, Search, Send, CheckCircle, Clock } from 'lucide-react';

const CustomerSupport = () => {
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'general',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', category: 'general', subject: '', message: '' });
    }, 3000);
  };

  const faqCategories = {
    general: [
      {
        question: 'How do I get started with Investx?',
        answer: 'Simply sign up for an account, subscribe to a plan, and you\'ll have immediate access to all platform features including real-time market data, valuation tools, and financial analysis.'
      },
      {
        question: 'What markets does Investx cover?',
        answer: 'Investx focuses primarily on the Zimbabwe Stock Exchange (ZSE) and provides comprehensive coverage of African markets including stocks, bonds, commodities, and currencies.'
      },
      {
        question: 'Is there a free trial available?',
        answer: 'Yes, we offer a 14-day free trial for new users. You can explore all features during the trial period before committing to a subscription.'
      }
    ],
    technical: [
      {
        question: 'How do I upload financial statements?',
        answer: 'Navigate to the Data Input section, select "Upload Financial Statements", and upload your Excel or CSV files. Our system will automatically parse and organize the data.'
      },
      {
        question: 'Can I export my analysis reports?',
        answer: 'Yes, you can export reports in multiple formats including PDF, Excel, and CSV. Simply click the export button on any analysis page.'
      },
      {
        question: 'How often is market data updated?',
        answer: 'Market data is updated in real-time during trading hours. Stock prices, indices, and trading volumes are refreshed every few seconds to ensure accuracy.'
      }
    ],
    billing: [
      {
        question: 'What payment methods do you accept?',
        answer: 'We accept major credit cards, bank transfers, and mobile money payments. All transactions are processed securely through our payment gateway.'
      },
      {
        question: 'Can I cancel my subscription anytime?',
        answer: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period.'
      },
      {
        question: 'Do you offer discounts for annual subscriptions?',
        answer: 'Yes, we offer a 20% discount for annual subscriptions compared to monthly billing. This provides significant savings for long-term users.'
      }
    ]
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-black text-white border-b border-gray-800">
        <div className="w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold hover:text-gray-300 transition">
              Investx
            </Link>
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="text-sm hover:text-gray-300 transition px-3 py-1 rounded hover:bg-gray-800"
              >
                Sign In
              </Link>
              <Link
                to="/subscribe"
                className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-medium transition"
              >
                Subscribe
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-green-600 via-green-700 to-emerald-800 text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <HelpCircle className="h-16 w-16 mx-auto mb-6" />
          <h1 className="text-5xl font-bold mb-4">Customer Support</h1>
          <p className="text-xl text-green-100">
            We're here to help you get the most out of Investx
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition text-center">
            <Mail className="h-10 w-10 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">Email Support</h3>
            <p className="text-gray-600 mb-4">support@investex.co.zw</p>
            <p className="text-sm text-gray-500">Response within 24 hours</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition text-center">
            <MessageCircle className="h-10 w-10 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">Live Chat</h3>
            <p className="text-gray-600 mb-4">Available 9 AM - 5 PM CAT</p>
            <p className="text-sm text-gray-500">Monday to Friday</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition text-center">
            <FileText className="h-10 w-10 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2">Documentation</h3>
            <p className="text-gray-600 mb-4">User guides & tutorials</p>
            <p className="text-sm text-gray-500">Comprehensive resources</p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <Search className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Frequently Asked Questions</h2>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-4 mb-6 border-b border-gray-200">
            {['general', 'technical', 'billing'].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 font-semibold capitalize transition ${
                  selectedCategory === category
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {faqCategories[selectedCategory].map((faq, idx) => (
              <div key={idx} className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">{faq.question}</h3>
                <p className="text-gray-700">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <Send className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Contact Us</h2>
          </div>

          {submitted ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-green-900 mb-2">Message Sent!</h3>
              <p className="text-green-700">We'll get back to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="general">General Inquiry</option>
                  <option value="technical">Technical Support</option>
                  <option value="billing">Billing Question</option>
                  <option value="feature">Feature Request</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Brief description of your inquiry"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Message *
                </label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Please provide details about your inquiry..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
              >
                <Send className="h-5 w-5" />
                Send Message
              </button>
            </form>
          )}
        </div>

        {/* Response Time Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6 flex items-start gap-4">
          <Clock className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-2">Response Times</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• General inquiries: Within 24 hours</li>
              <li>• Technical support: Within 4 hours (business days)</li>
              <li>• Billing questions: Within 12 hours</li>
              <li>• Urgent issues: Please call our support line</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="w-full px-6">
          <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
            © 2024 Investx Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CustomerSupport;

