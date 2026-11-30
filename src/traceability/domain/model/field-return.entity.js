export const PCR_OUTCOMES = ["ACHIEVED", "PREMATURE_FAILURE", "NOT_EVALUABLE"];

/**
 * Domain entity: the return of a delivered component from the field, with the service life reached and its PCR outcome.
 */
export class FieldReturn {
    constructor({
                    id = null, componentId = null, customerId = null, supplierOrganizationId = null, originRecuperationId = null, registeredByUserId = null,
                    hourmeterAtDelivery = 0, hourmeterAtReturn = 0, returnedAt = "", reason = "", pcrTargetHours = 0, serviceLifeHours = 0,
                    outcome = "NOT_EVALUABLE", originSpraySessionIds = []
                }) {
        this.id = id;
        this.componentId = componentId;
        this.customerId = customerId;
        this.supplierOrganizationId = supplierOrganizationId;
        this.originRecuperationId = originRecuperationId;
        this.registeredByUserId = registeredByUserId;
        this.hourmeterAtDelivery = hourmeterAtDelivery;
        this.hourmeterAtReturn = hourmeterAtReturn;
        this.returnedAt = returnedAt;
        this.reason = reason;
        this.pcrTargetHours = pcrTargetHours;
        this.serviceLifeHours = serviceLifeHours;
        this.outcome = outcome;
        this.originSpraySessionIds = originSpraySessionIds;
    }

    get isPrematureFailure() {
        return this.outcome === "PREMATURE_FAILURE";
    }

    /** Share of the PCR target reached (0..1+), null when not evaluable. */
    get pcrRatio() {
        return this.pcrTargetHours > 0 ? this.serviceLifeHours / this.pcrTargetHours : null;
    }
}
