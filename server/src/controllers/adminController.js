import mongoose from 'mongoose';
import User from '../models/User.js';
import {
  ALL_ROLES,
  ALL_STATUSES,
  ROLES,
  ROLE_PERMISSIONS,
  USER_STATUS,
} from '../config/roles.js';

const buildLast7DaysTrend = (aggregationRows) => {
  const countsByDate = new Map(aggregationRows.map((row) => [row._id, row.count]));
  const trend = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - offset);

    const isoDate = date.toISOString().slice(0, 10);
    trend.push({
      date: isoDate,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      count: countsByDate.get(isoDate) || 0,
    });
  }

  return trend;
};

/**
 * Inspect optional peer module collections without defining their schemas here.
 * Returns null count until Member 2/3/4 initialize those collections.
 */
const getPeerCollectionCounts = async () => {
  const db = mongoose.connection.db;
  if (!db) {
    return { courses: null, enrollments: null, quizzes: null };
  }

  const existing = await db.listCollections({}, { nameOnly: true }).toArray();
  const names = new Set(existing.map((c) => c.name));

  const readCount = async (collectionName) =>
    names.has(collectionName) ? db.collection(collectionName).countDocuments() : null;

  const [courses, enrollments, quizzes] = await Promise.all([
    readCount('courses'),
    readCount('enrollments'),
    readCount('quizzes'),
  ]);

  return { courses, enrollments, quizzes };
};

/**
 * GET /api/admin/stats
 * Admin dashboard overview metrics: user breakdown, status counts, signup trend, recent users.
 */
export const getOverviewStats = async (_req, res, next) => {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      newUsersLast7Days,
      newUsersLast30Days,
      roleAgg,
      dailySignupAgg,
      recentUsers,
      recentLogins,
      moduleCollections,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: USER_STATUS.ACTIVE }),
      User.countDocuments({ status: USER_STATUS.SUSPENDED }),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      User.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('name email role status createdAt lastLoginAt'),
      User.find({ lastLoginAt: { $ne: null } })
        .sort({ lastLoginAt: -1 })
        .limit(6)
        .select('name email role status lastLoginAt'),
      getPeerCollectionCounts(),
    ]);

    const roleBreakdown = {
      [ROLES.STUDENT]: 0,
      [ROLES.INSTRUCTOR]: 0,
      [ROLES.ADMIN]: 0,
    };
    for (const item of roleAgg) {
      if (item._id in roleBreakdown) {
        roleBreakdown[item._id] = item.count;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalUsers,
          activeUsers,
          suspendedUsers,
          newUsersLast7Days,
          newUsersLast30Days,
          roleBreakdown,
        },
        signupTrend: buildLast7DaysTrend(dailySignupAgg),
        recentUsers,
        recentLogins,
        rolePermissions: ROLE_PERMISSIONS,
        moduleCollections,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users
 * List users with search, role/status filtering, sorting, and pagination.
 */
export const getUsers = async (req, res, next) => {
  try {
    const {
      search = '',
      role = 'all',
      status = 'all',
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search && String(search).trim()) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    if (role !== 'all' && ALL_ROLES.includes(role)) {
      filter.role = role;
    }

    if (status !== 'all' && ALL_STATUSES.includes(status)) {
      filter.status = status;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      last_login: { lastLoginAt: -1 },
    };
    const sortOrder = sortMap[sort] || sortMap.newest;

    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);
    const skip = (parsedPage - 1) * parsedLimit;

    const [users, total] = await Promise.all([
      User.find(filter).sort(sortOrder).skip(skip).limit(parsedLimit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parsedPage,
          limit: parsedLimit,
          totalPages: Math.max(Math.ceil(total / parsedLimit), 1),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users/:id
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/users
 * Admin creates a new user account with any valid role and status.
 */
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = ROLES.STUDENT, status = USER_STATUS.ACTIVE, bio = '' } =
      req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (!ALL_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role provided.',
      });
    }

    if (!ALL_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status provided.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role,
      status,
      bio: String(bio).trim(),
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id
 * Admin updates user details, role permissions, or account status.
 */
export const updateUser = async (req, res, next) => {
  try {
    const { name, role, status, bio } = req.body;
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const isSelf = targetUser._id.toString() === req.user._id.toString();

    if (role !== undefined) {
      if (!ALL_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid role specified.',
        });
      }
      if (isSelf && role !== ROLES.ADMIN) {
        return res.status(400).json({
          success: false,
          message: 'You cannot remove your own admin role.',
        });
      }
      targetUser.role = role;
    }

    if (status !== undefined) {
      if (!ALL_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status specified.',
        });
      }
      if (isSelf && status === USER_STATUS.SUSPENDED) {
        return res.status(400).json({
          success: false,
          message: 'You cannot suspend your own account.',
        });
      }
      targetUser.status = status;
    }

    if (name !== undefined) {
      targetUser.name = String(name).trim();
    }

    if (bio !== undefined) {
      targetUser.bio = String(bio).trim();
    }

    await targetUser.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: { user: targetUser },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/users/:id
 * Admin deletes a user account (prevents self-deletion).
 */
export const deleteUser = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own administrator account.',
      });
    }

    await targetUser.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
