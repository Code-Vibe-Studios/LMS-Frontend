import assert from "node:assert/strict";
import test from "node:test";

import {
  APP_ROUTES,
  ROLE_ROUTE_ACCESS,
  SIDEBAR_NAV_ITEMS,
  getDefaultRouteForRole,
  getSafePostLoginRoute,
} from "./routes.ts";

test("manager defaults to institute dashboard route", () => {
  assert.equal(getDefaultRouteForRole("MANAGER"), APP_ROUTES.adminDashboard);
});

test("manager can access institute operational routes after login", () => {
  assert.equal(getSafePostLoginRoute("MANAGER", APP_ROUTES.teachers), APP_ROUTES.teachers);
  assert.equal(getSafePostLoginRoute("MANAGER", APP_ROUTES.students), APP_ROUTES.students);
  assert.equal(getSafePostLoginRoute("MANAGER", APP_ROUTES.courses), APP_ROUTES.courses);
  assert.equal(getSafePostLoginRoute("MANAGER", APP_ROUTES.batches), APP_ROUTES.batches);
  assert.equal(getSafePostLoginRoute("MANAGER", APP_ROUTES.profile), APP_ROUTES.profile);
});

test("manager sidebar includes institute operations and profile", () => {
  const labels = SIDEBAR_NAV_ITEMS.filter((item) => item.roles.includes("MANAGER")).map((item) => item.label);

  assert.deepEqual(labels, ["Dashboard", "Teachers", "Students", "Courses", "Assessments", "Live Classes", "Batches", "Profile"]);
});

test("role route access allows manager for institute paths", () => {
  const teachersAccess = ROLE_ROUTE_ACCESS.find((route) => route.prefix === APP_ROUTES.teachers);
  const dashboardAccess = ROLE_ROUTE_ACCESS.find((route) => route.prefix === APP_ROUTES.adminDashboard);
  const instituteRootAccess = ROLE_ROUTE_ACCESS.find((route) => route.prefix === APP_ROUTES.instituteAdminRoot);

  assert.equal(Boolean(teachersAccess?.roles.includes("MANAGER")), true);
  assert.equal(Boolean(dashboardAccess?.roles.includes("MANAGER")), true);
  assert.equal(Boolean(instituteRootAccess?.roles.includes("MANAGER")), true);
});
