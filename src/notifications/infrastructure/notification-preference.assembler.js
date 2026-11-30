import {NotificationPreference} from "@/notifications/domain/model/notification-preference.entity.js";

export class NotificationPreferenceAssembler {
    static toEntityFromResource(resource) {
        return new NotificationPreference({...resource});
    }

    /** Body of PUT /notification-preferences. */
    static toResourceFromEntity(entity) {
        const {id, userId, ...resource} = entity;
        return {...resource};
    }
}
