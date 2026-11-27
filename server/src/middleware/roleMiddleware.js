import { getPermissionsForRole } from '../config/roles.js';

/**
 * Restrict route access to users matching one of the allowed roles.
 * Reusable across all team modules (Member 1, 2, 3, 4).
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
};

/**
 * Restrict route access by fine-grained permission key from ROLE_PERMISSIONS.
 */
export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const userPermissions = getPermissionsForRole(req.user.role);
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: `Missing required permission: ${permission}.`,
      });
    }

    next();
  };
};
