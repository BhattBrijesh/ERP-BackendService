function buildInstituteWhere(req) {
  const auth = req.auth;    
  
  if (auth?.role === 'SUPERADMIN') {
    auth.tenantId = req?.user?.tenantId; 
    if (!auth?.tenantId) return { id: 'impossible' };
    return { tenantId: String(auth?.tenantId) };
  }

  if (auth.role === 'ADMIN') {
    return { id: { in: auth.institutionIds } };
  }

  if (auth?.role === 'PARENT' || auth?.role === 'USER') {
    return {}; // can see all institutes (or later restrict if needed)
  }

  // BranchHead / Teacher
  return { id: { in: [] } };
}
function buildStudentWhere(auth) {
  if (auth?.role === 'SUPERADMIN') return { id: { in: [] } };
  if (auth?.role === 'ADMIN') return { institutionId: { in: auth.institutionIds || [] } };
  if (auth?.role === 'BRANCHHEAD') return { branchId: { in: auth.branchIds || [] } };
  if (auth?.role === 'TEACHER') return { classId: { in: auth.classIds || [] } };
  if (auth?.role === 'PARENT' || auth?.role === 'USER') {
    return {  };
  }
  return { id: { in: [] } };
}

function buildBranchWhere(auth) {
  if (auth?.role === 'SUPERADMIN') {
    return { id: { in: [] } };
  }

  if (auth?.role === 'ADMIN') {
    return { institutionId: { in: auth.institutionIds || [] } };
  }

  if (auth?.role === 'BRANCHHEAD') {
    return { id: { in: auth.branchIds || [] } };
  }

  // Parent / User can see branches
  if (auth?.role === 'PARENT' || auth?.role === 'USER') {
    return {};
  }

  // Teacher
  return { id: { in: [] } };
}

function buildClassWhere(auth) {
  if (auth?.role === 'SUPERADMIN') {
    return { id: { in: [] } };
  }

  if (auth?.role === 'ADMIN') {
    return { institutionId: { in: auth.institutionIds || [] } };
  }

  if (auth?.role === 'BRANCHHEAD') {
    return { branchId: { in: auth.branchIds || [] } };
  }

  if (auth?.role === 'TEACHER') {
    return { id: { in: auth.classIds || [] } };
  }

  // Parent / User
  return { id: { in: [] } };
}

function buildEmployeeWhere(auth) {
  if (auth?.role === 'SUPERADMIN') {
    return { id: { in: [] } };
  }

  if (auth?.role === 'ADMIN') {
    return { institutionId: { in: auth.institutionIds || [] } };
  }

  if (auth?.role === 'BRANCHHEAD') {
    return { branchId: { in: auth.branchIds || [] } };
  }

  // Teacher / Parent / User
  return { id: { in: [] } };
}

function buildAcademicSessionWhere(auth) {
  if (auth?.role === 'SUPERADMIN') {
    return { id: { in: [] } };
  }

  if (auth?.role === 'ADMIN') {
    return { institutionId: { in: auth.institutionIds || [] } };
  }

  if (auth?.role === 'BRANCHHEAD') {
    return { branchId: { in: auth.branchIds || [] } };
  }

  // Parent / User can see academic sessions
  if (auth?.role === 'PARENT' || auth?.role === 'USER') {
    return {};
  }

  // Teacher
  return { id: { in: [] } };
}



module.exports = {
  buildInstituteWhere,
  buildStudentWhere,
  buildBranchWhere,
  buildClassWhere,
  buildEmployeeWhere,
  buildAcademicSessionWhere
};
