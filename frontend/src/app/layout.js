import './globals.css';
import { Toaster } from 'react-hot-toast';

export var metadata = {
  title: 'Foodie TZ - Order Smarter, Eat Faster',
  description: 'QR code based food ordering system for restaurants in Tanzania',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-inter bg-bg-main">
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1A1A1A',
              color: '#FFFFFF',
              borderRadius: '12px',
              padding: '12px 20px',
              fontFamily: 'Inter, sans-serif',
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}