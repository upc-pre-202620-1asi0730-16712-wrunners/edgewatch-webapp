export const ALERT_TYPES = ["PARAMETER_DEVIATION", "CRITICAL_FAULT", "RECURRING_PATTERN", "PREMATURE_FAILURE"];
export const ALERT_SEVERITIES = ["WARNING", "CRITICAL"];
export const ALERT_STATUSES = ["GENERATED", "ATTENDED"];

/**
 * Domain entity: an alert addressed to a role of the organization (GENERATED → ATTENDED).
 */
export class Alert {
    constructor({
                    id = null, organizationId = null, type = "PARAMETER_DEVIATION", severity = "WARNING", targetRole = "", title = "", message = "",
                    sourceType = "", sourceId = null, status = "GENERATED", emailDelivery = "NOT_REQUESTED", generatedAt = null,
                    attendedByUserId = null, attendedAt = null
                }) {
        this.id = id;
        this.organizationId = organizationId;
        this.type = type;
        this.severity = severity;
        this.targetRole = targetRole;
        this.title = title;
        this.message = message;
        this.sourceType = sourceType;
        this.sourceId = sourceId;
        this.status = status;
        this.emailDelivery = emailDelivery;
        this.generatedAt = generatedAt;
        this.attendedByUserId = attendedByUserId;
        this.attendedAt = attendedAt;
    }

    get isPending() {
        return this.status === "GENERATED";
    }

    get isCritical() {
        return this.severity === "CRITICAL";
    }
}
