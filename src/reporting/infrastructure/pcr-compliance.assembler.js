import {PcrComplianceEntry} from "@/reporting/domain/model/pcr-compliance-entry.entity.js";

export class PcrComplianceAssembler {
    static toEntitiesFromResponse(response) {
        if (response.status !== 200) return [];
        const resources = response.data instanceof Array ? response.data : response.data["entries"];
        return resources.map(resource => new PcrComplianceEntry({...resource}));
    }
}
