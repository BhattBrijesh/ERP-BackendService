// middleware/authorize.js
const { loadAuthScope } = require('@/services/authscope.service');

// TO-DO to be moved on config in future
function getModuleFromPath(path) {
  const p = path.toLowerCase();
  if (p.includes('/institutes') || p.includes('/institute')) return 'Institute';
  if (p.includes('/branches') || p.includes('/branch')) return 'Branch';
  if (p.includes('/users')) return 'UserLink';
  if (p.includes('/students') || p.includes('/student')) return 'Student';
  if (p.includes('/classes') || p.includes('/class')) return 'Class';
  if (p.includes('/fee-structures') || p.includes('/fee-structure')) return 'FeeStructure';
  if (p.includes('/student-fee-item')) return 'StudentFeeItem';
  if (p.includes('/academic-sessions')) return 'AcademicSession';
  if (p.includes('/employee')) return 'Employee';
  return null;
}


// TO-DO to be moved on config in future
function getActionFromMethod(method) {
  const m = method.toUpperCase();
  if (m === 'GET') return 'READ';
  if (m === 'POST') return 'CREATE';
  if (m === 'PUT' || m === 'PATCH') return 'UPDATE';
  if (m === 'DELETE') return 'DELETE';
  return null;
}

function hasPermission(permissions, module, action) {
  if (!module || !action) return true;
  return permissions.some(
    (p) =>
      p.module?.toLowerCase() === module?.toLowerCase() &&
      p.action?.toUpperCase() === action?.toUpperCase()
  );
}

async function authorize(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const scope = await loadAuthScope(
      req.user.id,
      req.user.role,
      req.user.permissions || []
    );
    req.auth = scope;

    const role = scope.role;
    const path = (req.baseUrl + req.path).toLowerCase();
    const module = getModuleFromPath(path);
    const action = getActionFromMethod(req.method);

    // ---------- SUPERADMIN ----------
    // only Institute module is allowed
    if (role === 'SUPERADMIN') {
      if (module !== 'Institute') {
        return res.status(403).json({ message: 'SuperAdmin can only access Institute module' });
      }
      return next();
    }

    // ---------- PARENT / USER ----------
    if (role === 'PARENT' || role === 'USER') {
      if (path.includes('/users')) {
        return next();
      }

      const allowedModules = ['institute', 'branch', 'student'];
      const moduleOk = module && allowedModules.includes(module.toLowerCase());
      const actionOk = action === 'READ';

      if (!moduleOk || !actionOk) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      return next();
    }

    // ---------- permission check ----------
    if (module && action && !hasPermission(scope.permissions, module, action)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    // ---------- ADMIN must have institution ----------
    if (role === 'ADMIN' && scope.institutionIds.length === 0) {
      return res.status(403).json({ message: 'No institution assigned' });
    }

    // ---------- BRANCHHEAD / TEACHER must have employee link ----------
    if ((role === 'BRANCHHEAD' || role === 'TEACHER') && scope.employeeIds.length === 0) {
      return res.status(403).json({ message: 'No employee link' });
    }

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authorize };