import PageLayout from '../components/PageLayout';
import PagePlaceholder from '../components/PagePlaceholder';

const Account = () => {
  return (
    <PageLayout title="Khách hàng | Quản lý tài khoản">
      <PagePlaceholder
        title="Quản lý tài khoản"
        subtitle="Quản lý thông tin tài khoản của Quý khách."
      />
    </PageLayout>
  );
};

export default Account;