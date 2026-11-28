# Self-Learned Tool Report: Swagger / OpenAPI 3.0

## 1. Why Swagger / OpenAPI?
During development, the MediSlot system exposed multiple REST endpoints (`/api/patients`, `/api/doctors`). Without formal API contracts, frontend integration and testing were manual and prone to documentation drift.

### Comparison: Swagger vs Postman Collections
| Criteria | Swagger / OpenAPI 3.0 (Chosen) | Postman Collections (Rejected) |
|---|---|---|
| **Storage** | Integrated in-code via JSDoc annotations | Separate external JSON file |
| **Drift Risk** | Low (lives directly above router functions) | High (developers forget to export/update) |
| **In-App Testing** | Browsable directly inside application at `/api-docs` | Requires installing external Postman desktop app |
| **CI Validation** | Can be validated via automated Jest test suites | Requires Newman CLI runner and sync tokens |

## 2. Implementation in MediSlot
1. Installed `swagger-jsdoc` and `swagger-ui-express`.
2. Created centralized specification configuration in `src/docs/swagger.js`.
3. Mounted interactive UI route in `src/app.js` at `/api-docs`.
4. Documented REST routes with `@openapi` JSDoc annotations specifying parameter types, schemas, and response codes.

## 3. Challenges Faced & Solutions
- **Issue**: JSDoc YAML indentation errors caused silent spec parsing failures.
- **Solution**: Implemented an automated unit test (`tests/unit/swaggerSpec.test.js`) that validates the generated JSON schema has paths and schemas populated during `npm test`.
