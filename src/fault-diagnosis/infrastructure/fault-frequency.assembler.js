import {FaultFrequencyEntry} from "@/fault-diagnosis/domain/model/fault-frequency-entry.entity.js";

export class FaultFrequencyAssembler {
    static toEntitiesFromResponse(response) {
        if (response.status !== 200) return [];
        const resources = response.data instanceof Array ? response.data : response.data["entries"];
        return resources.map(resource => new FaultFrequencyEntry({...resource}));
    }
}
