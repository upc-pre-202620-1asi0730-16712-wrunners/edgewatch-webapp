import {Alert} from "@/notifications/domain/model/alert.entity.js";

export class AlertAssembler {
    static toEntityFromResource(resource) {
        return new Alert({...resource});
    }

    static toEntitiesFromResponse(response) {
        if (response.status !== 200) return [];
        const resources = response.data instanceof Array ? response.data : response.data["alerts"];
        return resources.map(resource => this.toEntityFromResource(resource));
    }
}
