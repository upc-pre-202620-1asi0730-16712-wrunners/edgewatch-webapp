import {ControllerTag} from "@/equipment/domain/model/controller-tag.entity.js";

export class ControllerTagAssembler {
    static toEntityFromResource(resource) {
        return new ControllerTag({...resource});
    }

    static toEntitiesFromResponse(response) {
        if (response.status !== 200 && response.status !== 201) return [];
        const resources = response.data instanceof Array ? response.data : response.data["tags"];
        return resources.map(resource => this.toEntityFromResource(resource));
    }

    /** Body of PUT .../tag-mappings/{tagId}. */
    static toMappingResourceFromEntity(entity) {
        return {
            role: entity.role,
            subsystemId: entity.needsSubsystem ? entity.subsystemId : null,
            parameter: entity.needsParameter ? entity.parameter : null
        };
    }
}
