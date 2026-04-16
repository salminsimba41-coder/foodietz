'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SuperAdminLogin() {
  var router = useRouter();

  useEffect(function() {
    router.replace('/login?role=superadmin');
  }, [router]);

  return null;
}

// Old login component - keeping for reference
function OldSuperAdminLogin() {
  var router = useRouter();
  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [showPassword, setShowPassword] = useState(false);
  var [isLoading, setIsLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    try {
      var response = await api.post('/api/auth/super-admin/login', {
        email: email,
        password: password
      });

      if (response.data.success) {
        localStorage.setItem('foodietz_token', response.data.token);
        localStorage.setItem('foodietz_user', JSON.stringify(response.data.data));
        toast.success('Welcome Super Admin! 👑');
        router.push('/super-admin/dashboard');
      }
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Login failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-dark-text flex items-center justify-center px-6">
      <motion.div
        className="w-full max-w-md"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiShield className="text-white" size={32} />
          </div>
          <h1 className="font-poppins font-bold text-3xl text-white">Foodie TZ</h1>
          <p className="text-gray-400 mt-1">Super Admin Portal</p>
          <p className="text-gray-500 text-xs mt-2">⚠️ Authorized Personnel Only</p>
        </div>

        <form onSubmit={handleLogin} className="bg-gray-800 rounded-2xl p-8">
          <h2 className="font-poppins font-bold text-xl text-white text-center mb-6">
            Secure Login 🔒
          </h2>

          <div className="mb-4">
            <label className="text-sm font-medium text-gray-300 mb-1 block">Email</label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="email"
                value={email}
                onChange={function(e) { setEmail(e.target.value); }}
                placeholder="superadmin@foodietz.co.tz"
                className="w-full pl-12 pr-4 py-3 bg-gray-700 rounded-xl border border-gray-600
                           focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                           text-white placeholder:text-gray-500"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="text-sm font-medium text-gray-300 mb-1 block">Password</label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={function(e) { setPassword(e.target.value); }}
                placeholder="Enter your password"
                className="w-full pl-12 pr-12 py-3 bg-gray-700 rounded-xl border border-gray-600
                           focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                           text-white placeholder:text-gray-500"
              />
              <button
                type="button"
                onClick={function() { setShowPassword(!showPassword); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={isLoading}
            className="w-full gradient-orange text-white font-poppins font-bold py-3 rounded-xl
                       shadow-lg shadow-primary/30 disabled:opacity-70"
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Authenticating...
              </span>
            ) : (
              '🔑 Secure Login'
            )}
          </motion.button>
        </form>

        <p className="text-center text-gray-500 text-xs mt-6">
          🔒 This portal is monitored and all logins are logged
        </p>
      </motion.div>
    </div>
  );
}