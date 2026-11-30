/**
 * Domain entity: one row of the fault frequency report (cases of a parameter and band on an HVOF system within a period, US38).
 */
export class FaultFrequencyEntry {
    constructor({hvofSystemId = null, parameter = "", band = "warning", cases = 0, openCases = 0, recurringCases = 0, firstEpochMillis = 0, lastEpochMillis = 0}) {
        this.hvofSystemId = hvofSystemId;
        this.parameter = parameter;
        this.band = band;
        this.cases = cases;
        this.openCases = openCases;
        this.recurringCases = recurringCases;
        this.firstEpochMillis = firstEpochMillis;
        this.lastEpochMillis = lastEpochMillis;
    }

    get key() {
        return `${this.hvofSystemId}/${this.parameter}/${this.band}`;
    }
}
