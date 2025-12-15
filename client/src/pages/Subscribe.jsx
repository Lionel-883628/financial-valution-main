import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Star, Zap, Crown, ArrowRight, CreditCard, Shield } from 'lucide-react';

const Subscribe = () => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState('professional');
  const [billingCycle, setBillingCycle] = useState('monthly');

  const plans = {
    basic: {
      name: 'Basic',
      icon: Star,
      price: { monthly: 49, annual: 470 },
      description: 'Perfect for individual investors',
      features: [
        'Real-time market data',
        'Basic company analysis',
        '5 company profiles',
        'Standard reports',
        'Email support'
      ],
      color: 'blue'
    },
    professional: {
      name: 'Professional',
      icon: Zap,
      price: { monthly: 149, annual: 1430 },
      description: 'For financial analysts and advisors',
      features: [
        'Everything in Basic',
        'Advanced DCF valuation',
        'Unlimited company profiles',
        'Financial health scoring',
        'Export reports (PDF, Excel)',
        'Priority email support',
        'API access'
      ],
      color: 'green',
      popular: true
    },
    enterprise: {
      name: 'Enterprise',
      icon: Crown,
      price: { monthly: 499, annual: 4790 },
      description: 'For teams and organizations',
      features: [
        'Everything in Professional',
        'Multi-user accounts',
        'Custom integrations',
        'Dedicated account manager',
        '24/7 phone support',
        'Custom reporting',
        'Training & onboarding',
        'SLA guarantee'
      ],
      color: 'purple'
    }
  };

  const handleSubscribe = (planName) => {
    // In a real app, this would redirect to payment processing
    alert(`Redirecting to payment for ${planName} plan...`);
    // For demo purposes, we'll just navigate to login
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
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
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-blue-100 mb-8">
            Unlock powerful financial analysis tools for Zimbabwe Stock Exchange
          </p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm font-semibold ${billingCycle === 'monthly' ? 'text-white' : 'text-blue-200'}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
              className={`relative w-14 h-8 rounded-full transition ${
                billingCycle === 'annual' ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                  billingCycle === 'annual' ? 'transform translate-x-6' : ''
                }`}
              />
            </button>
            <span className={`text-sm font-semibold ${billingCycle === 'annual' ? 'text-white' : 'text-blue-200'}`}>
              Annual
              <span className="ml-2 text-green-300">Save 20%</span>
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {Object.entries(plans).map(([key, plan]) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === key;
            const price = plan.price[billingCycle];
            const monthlyEquivalent = billingCycle === 'annual' ? (price / 12).toFixed(0) : price;

            return (
              <div
                key={key}
                onClick={() => setSelectedPlan(key)}
                className={`bg-white border-2 rounded-lg p-8 cursor-pointer transition-all ${
                  isSelected
                    ? plan.color === 'blue' ? 'border-blue-600 shadow-xl scale-105' :
                      plan.color === 'green' ? 'border-green-600 shadow-xl scale-105' :
                      'border-purple-600 shadow-xl scale-105'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                } ${plan.popular ? 'relative' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className={`w-16 h-16 rounded-lg flex items-center justify-center mb-6 mx-auto ${
                  plan.color === 'blue' ? 'bg-blue-100' :
                  plan.color === 'green' ? 'bg-green-100' :
                  'bg-purple-100'
                }`}>
                  <Icon className={`h-8 w-8 ${
                    plan.color === 'blue' ? 'text-blue-600' :
                    plan.color === 'green' ? 'text-green-600' :
                    'text-purple-600'
                  }`} />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">{plan.name}</h3>
                <p className="text-gray-600 mb-6 text-center">{plan.description}</p>

                <div className="text-center mb-6">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-bold text-gray-900">${price}</span>
                    <span className="text-gray-600">
                      /{billingCycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </div>
                  {billingCycle === 'annual' && (
                    <p className="text-sm text-gray-500 mt-1">
                      ${monthlyEquivalent}/month billed annually
                    </p>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                        plan.color === 'blue' ? 'text-blue-600' :
                        plan.color === 'green' ? 'text-green-600' :
                        'text-purple-600'
                      }`} />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubscribe(plan.name);
                  }}
                  className={`w-full py-3 rounded-lg font-semibold transition ${
                    isSelected
                      ? plan.color === 'blue' ? 'bg-blue-600 hover:bg-blue-700 text-white' :
                        plan.color === 'green' ? 'bg-green-600 hover:bg-green-700 text-white' :
                        'bg-purple-600 hover:bg-purple-700 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                  }`}
                >
                  {isSelected ? 'Selected' : 'Select Plan'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Security & Payment Info */}
        <div className="bg-white border border-gray-200 rounded-lg p-8 mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-8 w-8 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-900">Secure Payment</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-blue-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Secure Checkout</h3>
                <p className="text-sm text-gray-600">SSL encrypted payments</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-6 w-6 text-green-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Money-Back Guarantee</h3>
                <p className="text-sm text-gray-600">30-day refund policy</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Check className="h-6 w-6 text-purple-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Cancel Anytime</h3>
                <p className="text-sm text-gray-600">No long-term contracts</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I change plans later?</h3>
              <p className="text-gray-600">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, 
                and we'll prorate the billing.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Is there a free trial?</h3>
              <p className="text-gray-600">
                Yes, all plans include a 14-day free trial. No credit card required to start.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600">
                We accept major credit cards, bank transfers, and mobile money payments for Zimbabwean customers.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Need help choosing a plan?</p>
          <Link
            to="/customer-support"
            className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-2"
          >
            Contact Support <ArrowRight className="h-4 w-4" />
          </Link>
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

export default Subscribe;

