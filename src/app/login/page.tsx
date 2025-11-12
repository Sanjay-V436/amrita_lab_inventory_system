'use client';
import { LoginForm } from '@/components/login-form';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check local storage to see if user is already authenticated
    const session = localStorage.getItem('isAdminAuthenticated');
    if (session === 'true') {
      setIsAuthenticated(true);
      router.push('/');
    }
  }, [router]);

  const handleLoginSuccess = () => {
    localStorage.setItem('isAdminAuthenticated', 'true');
    setIsAuthenticated(true);
    router.push('/');
  };

  if (isAuthenticated) {
     return (
        <div className="flex h-screen w-full items-center justify-center">
            <p>Redirecting...</p>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
      <LoginForm onLoginSuccess={handleLoginSuccess} />
    </div>
  );
}
