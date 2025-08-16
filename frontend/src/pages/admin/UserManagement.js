import React from 'react';

const UserManagement = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-2">Manage user accounts and permissions</p>
        </div>

        <div className="card text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            User Management Coming Soon
          </h2>
          <p className="text-gray-600">
            Comprehensive user management with role assignments and activity monitoring.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
