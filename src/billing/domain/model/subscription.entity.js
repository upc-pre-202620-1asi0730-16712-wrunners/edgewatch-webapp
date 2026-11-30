export const SUBSCRIPTION_STATUSES = ["ACTIVE", "EXPIRED", "CANCELLED"];

/**
 * Domain entity: the subscription of an organization to a plan for one year (ACTIVE, EXPIRED or CANCELLED).
 */
export class Subscription {
    constructor({id = null, organizationId = null, planId = null, startDate = "", endDate = "", status = "ACTIVE", daysToExpiry = null}) {
        this.id = id;
        this.organizationId = organizationId;
        this.planId = planId;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this._daysToExpiry = daysToExpiry;
    }

    /** Days until the end date, as reported by the platform (computed locally when missing). */
    get daysToExpiry() {
        if (this._daysToExpiry !== null && this._daysToExpiry !== undefined) return this._daysToExpiry;
        return Math.ceil((new Date(this.endDate).getTime() - Date.now()) / 86_400_000);
    }

    get isActive() {
        return this.status === "ACTIVE";
    }

    get isExpiringSoon() {
        return this.isActive && this.daysToExpiry < 30;
    }
}
