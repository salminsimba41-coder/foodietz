'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function KitchenLogin() {
  var router = useRouter();

  useEffect(function() {
    router.replace('/login?role=kitchen');
  }, [router]);

  return null;
}

// Old login component - keeping for reference
function OldKitchenLogin() {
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
      var response = await api.post('/api/auth/chef/login', {
        email: email,
        password: password
      });

      if (response.data.success) {
        localStorage.setItem('foodietz_token', response.data.token);
        localStorage.setItem('foodietz_user', JSON.stringify(response.data.data));
        toast.success('Welcome to the kitchen! 👨‍🍳');
        router.push('/kitchen/dashboard');
      }
    } catch (error) {
      var message = error.response ? error.response.data.message : 'Login failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center px-6">
      <motion.div
        className="w-full max-w-md"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="font-poppins font-bold text-3xl text-dark-text">🍽️ Foodie TZ</h1>
          <p className="text-light-text mt-1">Kitchen Portal</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="bg-white rounded-2xl p-8 shadow-sm">
          <h2 className="font-poppins font-bold text-xl text-dark-text text-center mb-6">
            Chef Login 👨‍🍳
          </h2>

          {/* Email */}
          <div className="mb-4">
            <label className="text-sm font-medium text-dark-text mb-1 block">Email</label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-light-text" size={18} />
              <input
                type="email"
                value={email}
                onChange={function(e) { setEmail(e.target.value); }}
                placeholder="chef@restaurant.com"
                className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border border-gray-200
                           focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                           text-dark-text placeholder:text-light-text"
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="text-sm font-medium text-dark-text mb-1 block">Password</label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-light-text" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={function(e) { setPassword(e.target.value); }}
                placeholder="Enter your password"
                className="w-full pl-12 pr-12 py-3 bg-gray-50 rounded-xl border border-gray-200
                           focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20
                           text-dark-text placeholder:text-light-text"
              />
              <button
                type="button"
                onClick={function() { setShowPassword(!showPassword); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-light-text hover:text-dark-text"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          {/* Login Button */}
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
                Logging in...
              </span>
            ) : (
              '🔑 Login'
            )}
          </motion.button>
        </form>

        <p className="text-center text-light-text text-sm mt-6">
          Need help? Contact your restaurant admin
        </p>
      </motion.div>
    </div>
  );
}