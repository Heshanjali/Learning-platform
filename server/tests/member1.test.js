import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_ROLES,
  ROLES,
  SIGNUP_ROLES,
  getPermissionsForRole,
} from '../src/config/roles.js';
import { authorize, requirePermission } from '../src/middleware/roleMiddleware.js';

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

test('Public signup roles exclude admin', () => {
  assert.deepEqual(SIGNUP_ROLES, ['student', 'instructor']);
  assert.equal(SIGNUP_ROLES.includes(ROLES.ADMIN), false);
  assert.equal(ALL_ROLES.includes(ROLES.ADMIN), true);
});

test('Role permissions resolve cleanly for student, instructor, and admin', () => {
  const studentPerms = getPermissionsForRole(ROLES.STUDENT);
  const instructorPerms = getPermissionsForRole(ROLES.INSTRUCTOR);
  const adminPerms = getPermissionsForRole(ROLES.ADMIN);

  assert.equal(studentPerms.includes('admin:dashboard'), false);
  assert.equal(instructorPerms.includes('course:create'), true);
  assert.equal(adminPerms.includes('users:delete'), true);
  assert.deepEqual(getPermissionsForRole('unknown'), []);
});

test('authorize middleware rejects unauthenticated and unauthorized callers', () => {
  const guard = authorize(ROLES.ADMIN);

  // Unauthenticated
  const unauthRes = createMockRes();
  let nextCalled = false;
  guard({}, unauthRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(unauthRes.statusCode, 401);

  // Wrong role
  const studentRes = createMockRes();
  guard({ user: { role: ROLES.STUDENT } }, studentRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(studentRes.statusCode, 403);

  // Allowed role
  const adminRes = createMockRes();
  guard({ user: { role: ROLES.ADMIN } }, adminRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
});

test('requirePermission middleware enforces fine-grained permissions', () => {
  const guard = requirePermission('users:update');

  const instructorRes = createMockRes();
  let nextCalled = false;
  guard({ user: { role: ROLES.INSTRUCTOR } }, instructorRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(instructorRes.statusCode, 403);

  const adminRes = createMockRes();
  guard({ user: { role: ROLES.ADMIN } }, adminRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
});
