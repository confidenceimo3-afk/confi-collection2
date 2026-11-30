/**
 * CONFI COLLECTION PARIS - Customer Authentication & Account Service
 * 
 * Provides user registration, login, logout, password recovery simulation,
 * session management, saved delivery addresses, and personal profile management.
 * 
 * ARCHITECTURE NOTICE:
 * Client-side storage (localStorage) is utilized for demonstration and prototype session persistence.
 * For production deployment, integrate with an enterprise OAuth2 / JWT backend (e.g. Firebase Auth, Supabase, or Custom Node/Express JWT).
 */

(function (window) {
  'use strict';

  const STORAGE_KEYS = {
    CURRENT_USER: 'confi_current_user',
    USERS_DB: 'confi_registered_users',
    AUTH_TOKEN: 'confi_auth_token'
  };

  // Seed default demonstration client if empty
  function getRegisteredUsers() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS_DB);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading users db', e);
    }
    const defaultUser = {
      id: 'USR_CONFI_001',
      firstName: 'Camille',
      lastName: 'Dupont',
      fullName: 'Camille Dupont',
      email: 'client@confiparis.com',
      password: 'Password123!', // Demo password
      phone: '+234 802 345 6789',
      memberTier: 'Privilège Maison',
      memberSince: '2023',
      addresses: [
        {
          id: 'ADDR_01',
          title: 'Primary Residence',
          recipient: 'Camille Dupont',
          street: '15 Boulevard Haussmann, Victoria Island',
          city: 'Lagos',
          state: 'Lagos State',
          country: 'Nigeria',
          postalCode: '101241',
          phone: '+234 802 345 6789',
          isDefault: true
        }
      ],
      preferences: {
        newsletter: true,
        smsAlerts: false,
        conciergeNotifications: true
      }
    };
    try {
      localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify([defaultUser]));
    } catch (e) {}
    return [defaultUser];
  }

  function saveRegisteredUsers(users) {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(users));
    } catch (e) {
      console.error('Error saving users db', e);
    }
  }

  const AuthService = {
    /**
     * Get currently authenticated user
     */
    getCurrentUser: function () {
      try {
        const u = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        return u ? JSON.parse(u) : null;
      } catch (e) {
        return null;
      }
    },

    /**
     * Check if user is authenticated
     */
    isAuthenticated: function () {
      return !!this.getCurrentUser();
    },

    /**
     * Authenticate user with email and password
     */
    login: function (email, password, rememberMe) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const cleanEmail = (email || '').trim().toLowerCase();
          const cleanPass = (password || '').trim();

          if (!cleanEmail || !cleanPass) {
            return reject(new Error('Please provide both email and password.'));
          }

          const users = getRegisteredUsers();
          const user = users.find(u => u.email.toLowerCase() === cleanEmail);

          if (!user) {
            return reject(new Error('No account found with this email address. Please register.'));
          }

          if (user.password !== cleanPass) {
            return reject(new Error('Incorrect password. Please verify your credentials.'));
          }

          // Generate simulated session token
          const token = 'CF_TOKEN_' + Math.random().toString(36).substring(2) + Date.now();
          const sessionUser = {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: `${user.firstName} ${user.lastName}`,
            email: user.email,
            phone: user.phone,
            memberTier: user.memberTier || 'Membre Confi',
            memberSince: user.memberSince || '2024',
            addresses: user.addresses || [],
            preferences: user.preferences || {}
          };

          try {
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(sessionUser));
            if (rememberMe) {
              localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
            } else {
              sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
            }
          } catch (e) {}

          resolve(sessionUser);
        }, 300);
      });
    },

    /**
     * Register a new user
     */
    register: function (formData) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const email = (formData.email || '').trim().toLowerCase();
          const password = (formData.password || '').trim();
          const firstName = (formData.firstName || '').trim();
          const lastName = (formData.lastName || '').trim();
          const phone = (formData.phone || '').trim();

          if (!firstName || !lastName) {
            return reject(new Error('First and last names are required.'));
          }
          if (!email || !email.includes('@')) {
            return reject(new Error('A valid email address is required.'));
          }
          if (!password || password.length < 6) {
            return reject(new Error('Password must be at least 6 characters long.'));
          }

          const users = getRegisteredUsers();
          if (users.some(u => u.email.toLowerCase() === email)) {
            return reject(new Error('An account already exists with this email address.'));
          }

          const newUser = {
            id: 'USR_CONFI_' + Date.now(),
            firstName: firstName,
            lastName: lastName,
            fullName: `${firstName} ${lastName}`,
            email: email,
            password: password,
            phone: phone || '+234 ---',
            memberTier: 'Nouveau Membre',
            memberSince: new Date().getFullYear().toString(),
            addresses: formData.address ? [
              {
                id: 'ADDR_' + Date.now(),
                title: 'Primary Address',
                recipient: `${firstName} ${lastName}`,
                street: formData.address,
                city: formData.city || 'Lagos',
                state: formData.state || 'Lagos State',
                country: 'Nigeria',
                postalCode: formData.postalCode || '101001',
                phone: phone,
                isDefault: true
              }
            ] : [],
            preferences: {
              newsletter: !!formData.newsletter,
              smsAlerts: false,
              conciergeNotifications: true
            }
          };

          users.push(newUser);
          saveRegisteredUsers(users);

          // Auto-login newly registered client
          const sessionUser = {
            id: newUser.id,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            fullName: newUser.fullName,
            email: newUser.email,
            phone: newUser.phone,
            memberTier: newUser.memberTier,
            memberSince: newUser.memberSince,
            addresses: newUser.addresses,
            preferences: newUser.preferences
          };
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(sessionUser));

          resolve(sessionUser);
        }, 350);
      });
    },

    /**
     * Terminate user session
     */
    logout: function () {
      try {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      } catch (e) {}
      return Promise.resolve(true);
    },

    /**
     * Request password reset instructions
     */
    forgotPassword: function (email) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const cleanEmail = (email || '').trim().toLowerCase();
          if (!cleanEmail || !cleanEmail.includes('@')) {
            return reject(new Error('Please enter a valid email address.'));
          }
          const users = getRegisteredUsers();
          const user = users.find(u => u.email.toLowerCase() === cleanEmail);
          // Even if user not found, standard security practice returns generic success
          resolve({
            success: true,
            message: `A secure reset link has been dispatched to ${cleanEmail}. Please check your inbox and spam folders.`
          });
        }, 400);
      });
    },

    /**
     * Update customer profile
     */
    updateProfile: function (updatedFields) {
      return new Promise((resolve, reject) => {
        const current = AuthService.getCurrentUser();
        if (!current) return reject(new Error('No authenticated user session.'));

        const users = getRegisteredUsers();
        const index = users.findIndex(u => u.id === current.id);
        if (index === -1) return reject(new Error('User not found.'));

        const target = users[index];
        if (updatedFields.firstName) target.firstName = updatedFields.firstName;
        if (updatedFields.lastName) target.lastName = updatedFields.lastName;
        target.fullName = `${target.firstName} ${target.lastName}`;
        if (updatedFields.phone) target.phone = updatedFields.phone;
        if (updatedFields.preferences) target.preferences = { ...target.preferences, ...updatedFields.preferences };

        users[index] = target;
        saveRegisteredUsers(users);

        const sessionUser = {
          ...current,
          firstName: target.firstName,
          lastName: target.lastName,
          fullName: target.fullName,
          phone: target.phone,
          preferences: target.preferences
        };
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(sessionUser));
        resolve(sessionUser);
      });
    },

    /**
     * Add or update an address
     */
    saveAddress: function (address) {
      return new Promise((resolve, reject) => {
        const current = AuthService.getCurrentUser();
        if (!current) return reject(new Error('No authenticated user session.'));

        const users = getRegisteredUsers();
        const index = users.findIndex(u => u.id === current.id);
        if (index === -1) return reject(new Error('User not found.'));

        const target = users[index];
        target.addresses = target.addresses || [];

        if (address.isDefault) {
          target.addresses.forEach(a => { a.isDefault = false; });
        }

        if (address.id) {
          const addrIndex = target.addresses.findIndex(a => a.id === address.id);
          if (addrIndex !== -1) {
            target.addresses[addrIndex] = { ...target.addresses[addrIndex], ...address };
          } else {
            target.addresses.push(address);
          }
        } else {
          address.id = 'ADDR_' + Date.now();
          target.addresses.push(address);
        }

        users[index] = target;
        saveRegisteredUsers(users);

        current.addresses = target.addresses;
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(current));
        resolve(target.addresses);
      });
    }
  };

  window.AuthService = AuthService;

})(window);
