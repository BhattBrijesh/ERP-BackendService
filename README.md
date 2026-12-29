# 🏫 ERP Backend Service

> 🎓 Production-ready Node.js backend REST API for the ERP Backend Service — managing institutes, branches, admissions, academics, fees, employees, and secure authentication with Redis caching.

---

## 📖 Overview / About

**ERP Backend Service** is a modular Node.js backend REST API built for an education ERP system. It powers end-to-end institute operations including multi-institution and branch management, academic sessions and classes, student admissions, application workflows with document verification, fee structure configuration, student fee tracking, employee management, and secure JWT-based authentication.

It uses **Prisma ORM with MySQL** for relational data persistence, **Redis** for high-speed caching and queue support, and **AWS S3** for secure document storage.

---

## ✨ Features

- 🏢 **Multi-Institution Management:** Manage multiple institutes and their associated branches.
- 🌿 **Branch Management:** Branch creation and updates with immutable field protection.
- 📚 **Classes & Sections:** Organize classes and sections per branch/academic session.
- 🗓️ **Academic Sessions:** Configure and manage active academic sessions.
- 📝 **Admission Workflow:** Full admission lifecycle including application requests, application processing, and document verification.
- 💰 **Fee Management:** Configure fee structures, fee structure items, and assign student fee items.
- 👨‍💼 **Employee Management:** Employee records and user-to-employee linking.
- 🔐 **JWT Authentication (RSA):** Secure authentication using RSA public/private key pairs, plus OTP verification via Nodemailer.
- ☁️ **AWS S3 Document Storage:** Presigned URL generation and secure file uploads via Multer and AWS SDK v3.
- ⚡ **Redis Caching:** Fast caching and queue support via Redis to improve API performance and response times.
- 📑 **Swagger API Docs:** Interactive OpenAPI documentation using `swagger-jsdoc` and `swagger-ui-express`.
- 📜 **Audit Logs:** Track critical system and application status history changes.
- 🛡️ **Role-Based Access Control:** Scope and permission-based route protection.
- ✅ **Robust Validation:** Schema validation using AJV (`ajv`, `ajv-errors`, `ajv-formats`).
- 📊 **Data Export/Import:** CSV and Excel handling via `csv-parse` and `xlsx`.

---

## 🧰 Tech Stack

| Category            | Technology           | Version / Role                                        |
| ------------------- | -------------------- | ----------------------------------------------------- |
| **Runtime**         | Node.js              | Server runtime                                        |
| **Framework**       | Express              | v5                                                    |
| **Language**        | JavaScript           | ES Modules (`@` alias → `./src`)                      |
| **ORM / Database**  | Prisma + MySQL       | Prisma v5, MySQL datasource                           |
| **Caching / Queue** | Redis                | In-memory caching & queue support                     |
| **Authentication**  | JWT (`jsonwebtoken`) | RSA public/private key pair                           |
| **File Storage**    | AWS S3               | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` |
| **Email / OTP**     | Nodemailer           | Email delivery + custom OTP service                   |
| **File Uploads**    | Multer               | Multipart form-data handling                          |
| **API Docs**        | Swagger              | `swagger-jsdoc`, `swagger-ui-express`                 |
| **Validation**      | AJV                  | `ajv`, `ajv-errors`, `ajv-formats`                    |
| **Logging**         | Winston              | Structured application logging                        |
| **Testing**         | Jest                 | Unit & integration testing                            |
| **Formatting**      | Prettier             | Code formatting                                       |
| **HTTP Client**     | Axios                | External API requests                                 |
| **CSV / Excel**     | `csv-parse`, `xlsx`  | Bulk data parsing & export                            |
| **Security**        | Helmet, CORS         | HTTP header security & cross-origin control           |
| **Environment**     | `dotenv`             | `.env` configuration loading                          |
| **Utilities**       | `uuid`               | Unique identifier generation                          |

---

## 📋 Prerequisites

- 🟢 **Node.js** (v18+ recommended)
- 📦 **npm**
- 🐬 **MySQL** server running and accessible
- ⚡ **Redis** server running (for caching/queue)
- ☁️ **AWS S3 Bucket** + IAM credentials
- 🔑 **RSA Key Pair** (public/private PEM keys for JWT signing/verification)
- ⚙️ Configured `.env` file with valid values

---

## 📂 Folder Structure

```text
├── .env
├── .gitignore
├── .prettierignore
├── .prettierrc
├── jsconfig.json
├── package.json
├── package-lock.json
├── README.md
├── prisma/
│   ├── schema.prisma          # MySQL datasource, enums & models
│   └── migrations/            # SQL migration files
├── postman/
│   ├── ApplicationRequest_APIs.postman_collection.json
│   └── ERP_Environment.postman_environment.json
└── src/
    ├── config/                # config.json, redisserver.js, table.config.js
    ├── services/              # auth, jwt, otp, s3, response, query, validation,
    │                          # authscope, branch services + keys/public.pem
    ├── provider/              # user.provider.js
    ├── module/
    │   ├── user/              # user.route.js, user.controller.js
    │   ├── institute/         # institute.route.js, institute.controller.js
    │   ├── branch/            # branch.route.js, branch.controller.js, checkImmutableFields.js
    │   ├── class/             # class.route.js, class.controller.js
    │   ├── academicSession/   # academicSession.route.js, academicSession.controller.js
    │   ├── student/           # student.route.js, student.controller.js, student.service.js
    │   ├── employee/          # employee.route.js, employee.controller.js
    │   ├── admission/
    │   │   ├── application/           # application.route.js, application.controller.js
    │   │   ├── applicationRequest/    # applicationRequest.route.js, applicationRequest.controller.js
    │   │   └── documentVerification/  # documentVerification.route.js, documentVerification.controller.js
    │   ├── feeStructure/      # feeStructure.routes.js, feeStructure.controller.js
    │   └── studentFeeItem/    # studentFeeItem.routes.js, studentFeeItem.controller.js
    ├── app.js
    └── server.js
```
