import ChangePassword from "./_components/ChangePassword";

const ChangePasswordPage = () => {
  return (
    <div className="mx-auto max-w-3xl p-2 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-heading">Account Settings</h1>

        <p className="my-1 text-sm text-body">
          Manage your account security and password.
        </p>
      </div>

      {/* Change Password */}
      <ChangePassword />
    </div>
  );
};

export default ChangePasswordPage;
