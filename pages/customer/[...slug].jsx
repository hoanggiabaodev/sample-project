import { useRouter } from 'next/router';
import { useEffect } from 'react';

const CustomerCatchAll = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/customer/login');
  }, [router]);

  return null;
};

export default CustomerCatchAll;