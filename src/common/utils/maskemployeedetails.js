// // utils/maskemployeedetails.js
// function maskAadhaar(value) {
//   if (!value) return value;
//   return `XXXX-XXXX-${value.slice(-4)}`;
// }

// function maskPan(value) {
//   if (!value) return value;
//   return `XXXXX${value.slice(5, 9)}X`; // keeps the numeric middle, masks the rest
// }

// function maskBankAccount(value) {
//   if (!value) return value;
//   return `${'X'.repeat(Math.max(value.length - 4, 0))}${value.slice(-4)}`;
// }

// function maskEmployeeForResponse(employee) {
//   return {
//     ...employee,
//     aadhaarNumber: maskAadhaar(employee.aadhaarNumber),
//     panNumber: maskPan(employee.panNumber),
    
//   };
// }

// module.exports = { maskEmployeeForResponse };

// TODO--------in future add validation here

function maskEmployeeForResponse(employee) {
  return employee;
}

module.exports = { maskEmployeeForResponse };