'use client';
import { useState, useEffect } from 'react';
import { X, Smartphone, Banknote, Loader2, CheckCircle } from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, onPaymentComplete, orderTotal, orderId }) => {
  const [paymentMethod, setPaymentMethod] = useState('mobile');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ussdSent, setUssdSent] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('pending'); // pending, checking, paid, failed

  const paymentMethods = [
    { id: 'mobile', name: 'Mobile Money', icon: Smartphone, description: 'Tigo Pesa, M-Pesa, Airtel Money' },
    { id: 'cash', name: 'Cash on Delivery', icon: Banknote, description: 'Pay when food arrives' }
  ];

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Cash payment - complete immediately
      if (paymentMethod === 'cash') {
        onPaymentComplete({ paymentMethod: 'cash' });
        onClose();
        return;
      }

      // Mobile money payment - initiate payment
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId,
          paymentMethod,
          amount: orderTotal, // Amount in TZS
          phone: phoneNumber,
          email: 'customer@foodietz.com',
          customerName: 'FoodieTz Customer'
        })
      });

      const paymentData = await response.json();

      if (paymentData.success) {
        // Push USSD sent successfully
        setUssdSent(true);
        setPaymentReference(paymentData.data.reference);
        // Start polling for payment status
        startPaymentPolling(orderId);
      } else {
        alert('Payment failed: ' + paymentData.message); 
      }
    } catch (error) {
      alert('Payment error: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Poll for payment status
  const startPaymentPolling = (orderId) => {
    let attempts = 0;
    const maxAttempts = 60; // Poll for 2 minutes (every 2 seconds)
    
    const checkStatus = async () => {
      attempts++;
      
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/track/${orderId}`);
        const data = await response.json();
        
        if (data.success && data.data) {
          const order = data.data;
          
          // Check if payment is confirmed
          if (order.status === 'PAID' || order.paymentStatus === 'COMPLETED') {
            setPaymentStatus('paid');
            // Wait a moment to show success, then complete
            setTimeout(() => {
              onPaymentComplete({ 
                reference: paymentReference,
                status: 'paid',
                order: order
              });
              onClose();
            }, 1500);
            return;
          }
          
          // Check if order was rejected/cancelled
          if (order.status === 'REJECTED' || order.status === 'CANCELLED') {
            setPaymentStatus('failed');
            return;
          }
        }
        
        // Continue polling if not max attempts
        if (attempts < maxAttempts && paymentStatus !== 'paid') {
          setTimeout(checkStatus, 2000); // Check every 2 seconds
        } else if (attempts >= maxAttempts) {
          setPaymentStatus('timeout');
        }
      } catch (error) {
        console.error('Payment status check error:', error);
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 2000);
        }
      }
    };
    
    // Start checking after 5 seconds (give time for user to enter PIN)
    setTimeout(checkStatus, 5000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {ussdSent ? 'Payment Initiated' : 'Complete Payment'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6">
          <div className="text-sm text-gray-600 mb-2">Order Total: TSh {orderTotal.toLocaleString()}</div>
          <div className="text-sm text-gray-600 mb-4">Order ID: {orderId}</div>
        </div>

        {ussdSent ? (
          // USSD Sent View - Auto-detect payment
          <div className="text-center py-6">
            {paymentStatus === 'paid' ? (
              // Payment Successful
              <>
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Payment Successful!</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Your payment has been confirmed. Redirecting...
                </p>
              </>
            ) : paymentStatus === 'failed' ? (
              // Payment Failed
              <>
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <X className="w-8 h-8 text-red-600" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Payment Failed</h4>
                <p className="text-sm text-gray-600 mb-4">
                  The payment was not completed. Please try again.
                </p>
                <button
                  onClick={() => {
                    setUssdSent(false);
                    setPaymentStatus('pending');
                  }}
                  className="w-full bg-orange-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-orange-600 transition-all"
                >
                  Try Again
                </button>
              </>
            ) : paymentStatus === 'timeout' ? (
              // Timeout
              <>
                <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                  <Smartphone className="w-8 h-8 text-yellow-600" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Checking Timeout</h4>
                <p className="text-sm text-gray-600 mb-4">
                  We couldn't confirm your payment. If you already paid, don't worry - it will still be processed.
                </p>
                <button
                  onClick={() => {
                    onPaymentComplete({ reference: paymentReference, status: 'pending' });
                    onClose();
                  }}
                  className="w-full bg-orange-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-orange-600 transition-all"
                >
                  Continue
                </button>
              </>
            ) : (
              // Waiting for payment
              <>
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Push USSD Sent!</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Please check your phone ({phoneNumber}) and approve the payment request.
                </p>
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-xs text-gray-500 mb-1">Reference Number</p>
                  <p className="text-sm font-mono font-semibold text-gray-900">{paymentReference}</p>
                </div>
                <p className="text-xs text-gray-500 mb-4">
                  <Loader2 className="inline w-3 h-3 mr-1 animate-spin" />
                  Waiting for payment confirmation...
                </p>
              </>
            )}
          </div>
        ) : (
          // Payment Form View
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-4 border rounded-lg flex items-center space-x-3 transition-all ${
                      paymentMethod === method.id
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-gray-300 bg-white text-gray-700'
                    }`}
                  >
                    <method.icon className="w-5 h-5" />
                    <span>{method.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'mobile' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="255XXXXXXXXX (e.g., 255712345678)"
                  maxLength="12"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Format: 255 followed by 9 digits (e.g., 255712345678)
                </p>
                {phoneNumber && !phoneNumber.match(/^255\d{9}$/) && (
                  <p className="text-xs text-red-500 mt-1">
                    ⚠️ Invalid format. Must be 255XXXXXXXXX (12 digits total)
                  </p>
                )}
              </div>
            )}

            {paymentMethod === 'cash' && (
              <div className="mb-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Cash on Delivery:</strong> You will pay when your food arrives.
                  </p>
                </div>
              </div>
            )}

            <div className="mb-6">
              <button
                onClick={handlePayment}
                disabled={isProcessing || !paymentMethod || (paymentMethod === 'mobile' && !phoneNumber.match(/^255\d{9}$/))}
                className="w-full bg-orange-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
              >
                {isProcessing ? (
                  <>
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-t-transparent border-r-transparent border-b-orange-500"></div>
                    <span className="ml-2">Processing...</span>
                  </>
                ) : paymentMethod === 'cash' ? (
                  <>
                    <Banknote className="inline-block w-5 h-5 mr-2" />
                    <span>Place Order - Cash on Delivery</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="inline-block w-5 h-5 mr-2" />
                    <span>Pay TSh {orderTotal.toLocaleString()}</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-xs text-gray-500 text-center mt-4">
              <p>Secure payment powered by Sonicpesa</p>
              <p className="font-semibold text-orange-600">TSh {orderTotal.toLocaleString()}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
