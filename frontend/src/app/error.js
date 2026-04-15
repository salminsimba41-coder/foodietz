'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }) {
  useEffect(function() {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main">
      <div className="text-center p-6">
        <h2 className="text-2xl font-bold text-danger mb-4">Something went wrong!</h2>
        <p className="text-light-text mb-4">{error.message}</p>
        <button
          onClick={function() { reset(); }}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
