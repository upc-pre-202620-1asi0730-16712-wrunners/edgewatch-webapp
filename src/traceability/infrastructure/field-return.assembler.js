import {FieldReturn} from "@/traceability/domain/model/field-return.entity.js";

export class FieldReturnAssembler {
    static toEntityFromResource(resource) {
        return new FieldReturn({...resource});
    }

    static toEntitiesFromResponse(response) {
        if (response.status !== 200) return [];
        const resources = response.data instanceof Array ? response.data : response.data["fieldReturns"];
        return resources.map(resource => this.toEntityFromResource(resource));
    }

    /** Body of POST /components/{id}/field-returns. */
    static toRegisterResource({hourmeterAtReturn, returnedAt, reason}) {
        return {hourmeterAtReturn, returnedAt, reason};
    }
}
