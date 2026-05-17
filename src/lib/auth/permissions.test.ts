import assert from "node:assert/strict";
import test from "node:test";

import {
  canCreateManager,
  canDeactivateUser,
  canManageInstituteOperations,
  canManagePrivilegedInstituteUsers,
  getCreatableInstituteUserRoles,
} from "./permissions.ts";

test("institute operations permissions include manager", () => {
  assert.equal(canManageInstituteOperations("INSTITUTE_ADMIN"), true);
  assert.equal(canManageInstituteOperations("MANAGER"), true);
  assert.equal(canManageInstituteOperations("TEACHER"), false);
  assert.equal(canManageInstituteOperations("STUDENT"), false);
});

test("only institute admins can manage privileged institute users or create managers", () => {
  assert.equal(canManagePrivilegedInstituteUsers("INSTITUTE_ADMIN"), true);
  assert.equal(canManagePrivilegedInstituteUsers("MANAGER"), false);
  assert.equal(canCreateManager("INSTITUTE_ADMIN"), true);
  assert.equal(canCreateManager("MANAGER"), false);
});

test("creatable institute user roles hide manager for manager users", () => {
  assert.deepEqual(getCreatableInstituteUserRoles("INSTITUTE_ADMIN"), ["TEACHER", "MANAGER"]);
  assert.deepEqual(getCreatableInstituteUserRoles("MANAGER"), ["TEACHER"]);
});

test("manager deactivation permissions are limited to teacher and student users", () => {
  assert.equal(canDeactivateUser("MANAGER", "TEACHER"), true);
  assert.equal(canDeactivateUser("MANAGER", "STUDENT"), true);
  assert.equal(canDeactivateUser("MANAGER", "MANAGER"), false);
  assert.equal(canDeactivateUser("MANAGER", "INSTITUTE_ADMIN"), false);
});
