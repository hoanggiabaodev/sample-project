import PageLayout from '../components/PageLayout';
import AccountManagement from './components/AccountManagement';

const AccountPage = () => {
  return (
    <PageLayout title="Khách hàng | Tài khoản của tôi">
      <AccountManagement />
    </PageLayout>
  );
};

export default AccountPage;