// services/authScope.js
const queryService = require('@/services/query.service');

async function loadAuthScope(userId, jwtRole, jwtPermissions = []) {
  const role = (jwtRole || '').toUpperCase();
  const prisma = queryService.getPrisma();
  const redis = global.client;

  await clearAuthScopeCache(userId) //TO-DO: Remove this line after testing, it clears the cache every time, which is not ideal for production

  const cacheKey = `authScope:${userId}`;

  // ---------- 1. Try full scope cache first ----------
  if (redis) {
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
  }

  const scope = {
    userId,
    role,
    permissions: jwtPermissions || [],
    institutionIds: [],
    branchIds: [],
    classIds: [],
    employeeIds: [],
    studentIds: [],
    tenantId: null,
  };

  // ---------- 2. PARENT / USER ----------
  if (role === 'PARENT' || role === 'USER') {
    const links = await prisma.userStudentLink.findMany({
      where: { userId, status: 'ACTIVE' },
      select: { studentId: true },
    });
    scope.studentIds = links.map((l) => l.studentId);

    if (redis) {
      await redis.set(cacheKey, JSON.stringify(scope), 'EX', 300); // Cache for 5 minutes
    }
    return scope;
  }

  // ---------- 3. Employee links (ADMIN / BRANCHHEAD / TEACHER / SUPERADMIN) ----------
  const links = await prisma.userEmployeeLink.findMany({
    where: { userId, status: 'ACTIVE' },
    select: {
      institutionId: true,
      relatedId: true,
      relationshipType: true,
      employeeId: true,
    },
  });

  for (const link of links) {
    const rel = (link.relationshipType || '').toUpperCase();

    if (rel === 'SUPERADMIN') {
      if (link.institutionId) {
        scope.institutionIds.push(link.institutionId);
      }
      continue;
    }

    if (rel === 'ADMIN') {
      // prefer relatedId, fallback to institutionId
      const instId = link.relatedId || link.institutionId;
      if (instId) scope.institutionIds.push(instId);
    }

    if (rel === 'BRANCHHEAD') {
      if (link.relatedId) scope.branchIds.push(link.relatedId);
      if (link.employeeId) scope.employeeIds.push(link.employeeId);
      if (link.institutionId) scope.institutionIds.push(link.institutionId);
    }

    if (rel === 'TEACHER') {
      if (link.relatedId) scope.classIds.push(link.relatedId);
      if (link.employeeId) scope.employeeIds.push(link.employeeId);
      if (link.institutionId) scope.institutionIds.push(link.institutionId);
    }
  }

  // ---------- 4. Load tenantId for SUPERADMIN ----------
  if (role === 'SUPERADMIN' && scope.institutionIds.length > 0) {
    const inst = await prisma.institution.findFirst({
      where: { id: { in: scope.institutionIds } },
      select: { tenantId: true },
    });
    scope.tenantId = inst?.tenantId || null;
  }

  // ---------- 5. Deduplicate ----------
  scope.institutionIds = [...new Set(scope.institutionIds)];
  scope.branchIds = [...new Set(scope.branchIds)];
  scope.classIds = [...new Set(scope.classIds)];
  scope.employeeIds = [...new Set(scope.employeeIds)];

  // ---------- 6. Cache the final scope ----------
  if (redis) {
    await redis.set(cacheKey, JSON.stringify(scope), 'EX', 300); // Cache for 5 minutes
  }

  return scope;
}


async function clearAuthScopeCache(userId) {
  if (global.client) {
    await global.client.del(`authScope:${userId}`);
  }
}

module.exports = { loadAuthScope,clearAuthScopeCache };