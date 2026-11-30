import {BaseApi} from "@/shared/infrastructure/base-api.js";
import {BaseEndpoint} from "@/shared/infrastructure/base-endpoint.js";

const alertsEndpointPath = import.meta.env.VITE_ALERTS_ENDPOINT_PATH;
const notificationPreferencesEndpointPath = import.meta.env.VITE_NOTIFICATION_PREFERENCES_ENDPOINT_PATH;

/**
 * API gateway of the Notifications bounded context (EdgeWatch Platform).
 * Alerts are the ones addressed to the roles of the signed-in user; the platform resolves them from the token.
 * @extends BaseApi
 */
export class NotificationsApi extends BaseApi {
    #alertsEndpoint;
    #preferencesEndpoint;

    constructor() {
        super();
        this.#alertsEndpoint = new BaseEndpoint(this, alertsEndpointPath);
        this.#preferencesEndpoint = new BaseEndpoint(this, notificationPreferencesEndpointPath);
    }

    /** @param {{status?: string, severity?: string}} filters */
    getAlerts(filters = {}) {
        return this.#alertsEndpoint.getAllBy(filters);
    }

    /** PATCH /alerts/{id}/attention */
    attendAlert(id) {
        return this.#alertsEndpoint.patchNested(id, "attention", {});
    }

    getNotificationPreferences() {
        return this.#preferencesEndpoint.getAll();
    }

    updateNotificationPreferences(resource) {
        return this.http.put(notificationPreferencesEndpointPath, resource);
    }
}
