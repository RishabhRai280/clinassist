import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Audit event severity levels used for filtering and badge display.
 */
export type AuditSeverity = "info" | "warning" | "critical" | "success";

/**
 * Audit event categories for grouping and filtering.
 */
export type AuditCategory =
    | "auth"
    | "patient_record"
    | "consultation"
    | "emr_sync"
    | "admin"
    | "telehealth"
    | "document"
    | "system";

/**
 * Shape of an audit log entry as stored in Firestore.
 * `id` is added by useAuditLogs after reading from Firestore.
 */
export interface AuditLogEntry {
    id?: string;
    timestamp: any; // Firestore serverTimestamp
    userId: string;
    userName: string;
    userRole: string;
    event: string;
    details?: string;
    category: AuditCategory;
    severity: AuditSeverity;
    metadata?: Record<string, any>;
}

/**
 * Log an auditable event to the `audit_logs` Firestore collection.
 *
 * This is a fire-and-forget call — it never blocks the caller.
 * Errors are caught and logged to console so they never crash the app.
 *
 * @example
 * ```ts
 * logAuditEvent({
 *   userId: user.uid,
 *   userName: "Dr. Sakshi",
 *   userRole: "doctor",
 *   event: "Accessed Patient Record",
 *   details: "Viewed record for patient ID 101",
 *   category: "patient_record",
 *   severity: "info",
 * });
 * ```
 */
export function logAuditEvent(
    entry: Omit<AuditLogEntry, "id" | "timestamp">
): void {
    // Fire and forget — we never want audit logging to block the UI
    addDoc(collection(db, "audit_logs"), {
        ...entry,
        timestamp: serverTimestamp(),
    }).catch((err) => {
        console.error("[Audit] Failed to log event:", err);
    });
}

/* ─── Convenience helpers for common audit events ─── */

export function logLogin(userId: string, userName: string, userRole: string, method: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole,
        event: "User Logged In",
        details: `Authenticated via ${method}`,
        category: "auth",
        severity: "info",
    });
}

export function logLogout(userId: string, userName: string, userRole: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole,
        event: "User Logged Out",
        category: "auth",
        severity: "info",
    });
}

export function logRecordAccess(userId: string, userName: string, userRole: string, recordId: string, recordType: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole,
        event: `Accessed ${recordType}`,
        details: `Record ID: ${recordId}`,
        category: "patient_record",
        severity: "info",
    });
}

export function logConsultationSaved(userId: string, userName: string, appointmentId: string, patientName: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole: "doctor",
        event: "Consultation Saved",
        details: `Appointment: ${appointmentId}, Patient: ${patientName}`,
        category: "consultation",
        severity: "success",
    });
}

export function logEmrSync(userId: string, userName: string, status: "success" | "failure", details: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole: "doctor",
        event: `EMR Sync ${status === "success" ? "Completed" : "Failed"}`,
        details,
        category: "emr_sync",
        severity: status === "success" ? "success" : "warning",
    });
}

export function logTelehealthSession(userId: string, userName: string, userRole: string, action: string, roomId: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole,
        event: `Telehealth: ${action}`,
        details: `Room: ${roomId}`,
        category: "telehealth",
        severity: "info",
    });
}

export function logDocumentUpload(userId: string, userName: string, fileName: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole: "patient",
        event: "Document Uploaded",
        details: `File: ${fileName}`,
        category: "document",
        severity: "info",
    });
}

export function logAdminAction(userId: string, userName: string, action: string, details?: string): void {
    logAuditEvent({
        userId,
        userName,
        userRole: "admin",
        event: action,
        details,
        category: "admin",
        severity: "warning",
    });
}
