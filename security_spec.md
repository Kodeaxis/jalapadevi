# Firestore Security Specification — Jalapadevi Water Solution Center

## 1. Data Invariants
1. **Admin Authority Isolation**: Only an authenticated user whose email is verified (`request.auth.token.email_verified == true`) and either matches the bootstrapped admin (`anishbas559@gmail.com`) or exists in `/admins/{uid}` holds `isAdmin()` privileges.
2. **No Self-Assigned Roles**: Public sign-ups creating `/users/{userId}` are strictly restricted to `role == 'customer'`. Any attempt to create or update `/users/{userId}` with `role == 'admin'` by a non-admin returns `PERMISSION_DENIED`.
3. **Catalog & Post Publishing Gate**: Unauthenticated and customer reads against `/products/{productId}` and `/posts/{postId}` are permitted ONLY when `resource.data.published == true`. Unpublished drafts are accessible only to verified admins.
4. **Public Inquiry Write-Only Gate (PII Isolation)**: Public visitors may create `/inquiries/{inquiryId}` documents ONLY with `status == 'New'` and no `adminNotes`. They cannot read, list, update, or delete inquiries. Only verified admins may list, update status/notes, or delete inquiries (signed-in customers may read only inquiries stamped with their own `request.auth.uid`).
5. **Immutable Audit Timestamps & Keys**: All creates enforce `createdAt == request.time && updatedAt == request.time`, strict `keys().hasAll(...) && keys().hasOnly(...)`, regex-guarded document IDs (`^[a-zA-Z0-9_\-]+$`), and bounded string/array sizes.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Fail with `PERMISSION_DENIED`)
1. **Privilege Escalation via Signup**: Non-admin user creates `/users/{uid}` with `{ ..., role: "admin" }`. -> Denied (`role == 'customer'` enforced).
2. **Privilege Escalation via Profile Update**: Existing customer updates `/users/{uid}` changing `role` to `"admin"`. -> Denied (`affectedKeys().hasOnly(['displayName', 'phone', 'city', 'address', 'updatedAt'])`).
3. **Unverified Admin Email Spoof**: User signs up via email/password with `anishbas559@gmail.com` before clicking verification link (`email_verified: false`) and attempts to write `/products/test-1`. -> Denied (`email_verified == true` enforced in `isAdmin()`).
4. **Admin Registry Self-Insertion**: Customer tries to write `/admins/{uid}` with `{ uid, email, role: "admin" }`. -> Denied (`isBootstrappedAdmin()` required).
5. **Unpublished Draft Scraping**: Anonymous visitor queries `/products` without `where("published", "==", true)`. -> Denied (`allow list: if existing().published == true || isAdmin()`).
6. **Direct Draft Post Fetch**: Customer calls `getDoc` on an unpublished `/posts/{postId}`. -> Denied (`existing().published == true || isAdmin()`).
7. **Inquiry PII Scraping**: Customer calls `getDocs(collection(db, "inquiries"))` without `where("userId", "==", uid)`. -> Denied (`allow list: if isAdmin() || (isSignedIn() && existing().userId == request.auth.uid)`).
8. **Cross-User Inquiry Read**: Customer A attempts `getDoc` on Customer B's `/inquiries/{id}`. -> Denied.
9. **Inquiry Status Forgery on Create**: Anonymous user submits `/inquiries/{id}` with `status: "Converted"` or injects `adminNotes: "Approved"`. -> Denied (`status == 'New'` and `hasOnly` reject `adminNotes`).
10. **Shadow Field Injection on Product**: User or compromised script writes `/products/{id}` with an extra ghost field `{ isVerified: true }`. -> Denied (`hasOnly` rejects unknown keys).
11. **Path ID Poisoning / Resource Exhaustion**: Attacker writes `/inquiries/{1500-char-id}` or passes a 10KB `customerName`. -> Denied (`isValidId` <= 128 chars, `customerName.size() <= 100`).
12. **Client Timestamp Tampering**: Client creates `/products/{id}` or `/users/{uid}` with backdated `createdAt`. -> Denied (`createdAt == request.time`).
