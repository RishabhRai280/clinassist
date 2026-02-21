import { useState, useEffect, useCallback } from "react";
import {
    collection,
    query,
    orderBy,
    limit,
    onSnapshot,
    where,
    QueryConstraint,
    startAfter,
    getDocs,
    DocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { AuditLogEntry, AuditCategory, AuditSeverity } from "@/lib/audit";

export interface AuditLogFilters {
    category?: AuditCategory;
    severity?: AuditSeverity;
    userId?: string;
    maxResults?: number;
}

/**
 * Real-time Firestore hook for audit logs.
 * Streams `audit_logs` collection with optional filters.
 * Returns logs sorted newest-first.
 */
export const useAuditLogs = (filters?: AuditLogFilters) => {
    const [logs, setLogs] = useState<AuditLogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const constraints: QueryConstraint[] = [
            orderBy("timestamp", "desc"),
            limit(filters?.maxResults || 100),
        ];

        if (filters?.category) {
            constraints.unshift(where("category", "==", filters.category));
        }
        if (filters?.severity) {
            constraints.unshift(where("severity", "==", filters.severity));
        }
        if (filters?.userId) {
            constraints.unshift(where("userId", "==", filters.userId));
        }

        const q = query(collection(db, "audit_logs"), ...constraints);

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const entries: AuditLogEntry[] = [];
                snapshot.forEach((doc) => {
                    entries.push({ id: doc.id, ...doc.data() } as AuditLogEntry);
                });
                setLogs(entries);
                setLoading(false);
            },
            (err) => {
                console.error("[useAuditLogs] Firestore error:", err);
                setError("Failed to load audit logs");
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [filters?.category, filters?.severity, filters?.userId, filters?.maxResults]);

    return { logs, loading, error };
};
