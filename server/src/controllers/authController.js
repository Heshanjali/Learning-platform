import User from '../models/User.js';
import {
  ROLES,
  SIGNUP_ROLES,
  USER_STATUS,
  getPermissionsForRole,
} from '../config/roles.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signToken,
} from '../utils/generateToken.js';

const buildAuthPayload = (user, token) => ({
  token,
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    avatar: user.avatar,
    bio: user.bio,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  },
  permissions: getPermissionsForRole(user.role),
});

/**
 * POST /api/auth/register
 * Public signup for students and instructors.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const requestedRole = role ? String(role).toLowerCase() : ROLES.STUDENT;
    if (!SIGNUP_ROLES.includes(requestedRole)) {
      return res.status(403).json({
        success: false,
        message: 'Public registration is limited to student or instructor accounts.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: requestedRole,
      lastLoginAt: new Date(),
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: buildAuthPayload(user, token),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate an existing user by email and password.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (user.status === USER_STATUS.SUSPENDED) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact an administrator.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: buildAuthPayload(user, token),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clear HTTP-only authentication cookie.
 */
export const logout = (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};

/**
 * GET /api/auth/me
 * Return authenticated user's profile and effective permissions.
 */
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      permissions: getPermissionsForRole(req.user.role),
    },
  });
};

/**
 * PATCH /api/auth/profile
 * Allow the authenticated user to update their own profile details.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, avatar } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (trimmedName.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Name must be at least 2 characters.',
        });
      }
      updates.name = trimmedName;
    }

    if (bio !== undefined) {
      updates.bio = String(bio).trim();
    }

    if (avatar !== undefined) {
      updates.avatar = String(avatar).trim();
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: updatedUser,
        permissions: getPermissionsForRole(updatedUser.role),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/auth/password
 * Allow the authenticated user to change their password.
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    const token = signToken(user);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};
