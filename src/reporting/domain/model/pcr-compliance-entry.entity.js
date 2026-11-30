export const PCR_COMPLIANCE_GROUPINGS = ["SUPPLIER", "MACHINE_MODEL", "COMPONENT_TYPE"];

/**
 * Domain entity: one row of the PCR compliance report (field returns grouped by supplier, machine model or component type).
 */
export class PcrComplianceEntry {
    constructor({groupKey = "", groupLabel = "", totalReturned = 0, achievedPcr = 0, prematureFailures = 0, notEvaluable = 0, complianceRate = 0, averageServiceLifeHours = 0}) {
        this.groupKey = groupKey;
        this.groupLabel = groupLabel;
        this.totalReturned = totalReturned;
        this.achievedPcr = achievedPcr;
        this.prematureFailures = prematureFailures;
        this.notEvaluable = notEvaluable;
        this.complianceRate = complianceRate;
        this.averageServiceLifeHours = averageServiceLifeHours;
    }

    get compliancePercent() {
        return Math.round(this.complianceRate * 100);
    }
}
