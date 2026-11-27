// A bcrypt hash of a throwaway value. Used only to keep the "email not found"
// path about as expensive as the real bcrypt comparison. This is not a secret.
export const DUMMY_PASSWORD_HASH =
  "$2b$12$CdmRvIGMwq7rVMNVvDM9X.zVCneCGQFfL9iNByBm5t0mCUSrrpUza";
