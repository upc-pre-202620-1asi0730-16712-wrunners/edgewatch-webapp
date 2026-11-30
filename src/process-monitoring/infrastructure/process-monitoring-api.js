import {BaseApi} from "@/shared/infrastructure/base-api.js";
import {BaseEndpoint} from "@/shared/infrastructure/base-endpoint.js";

const sessionsEndpointPath = import.meta.env.VITE_SPRAY_SESSIONS_ENDPOINT_PATH;
const recuperationsEndpointPath = import.meta.env.VITE_RECUPERATIONS_ENDPOINT_PATH;
const hvofSystemsEndpointPath = import.meta.env.VITE_HVOF_SYSTEMS_ENDPOINT_PATH;

/**
 * API gateway of the Process Monitoring bounded context (EdgeWatch Platform).
 * Readings and deviations are sub-resources of a spray session.
 * @extends BaseApi
 */
export class ProcessMonitoringApi extends BaseApi {
    #sessionsEndpoint;
    #recuperationsEndpoint;

    constructor() {
        super();
        this.#sessionsEndpoint = new BaseEndpoint(this, sessionsEndpointPath);
        this.#recuperationsEndpoint = new BaseEndpoint(this, recuperationsEndpointPath);
    }

    /** Sessions of the signed-in organization (resolved from the token). */
    getSessions() {
        return this.#sessionsEndpoint.getAll();
    }

    /** GET /recuperations/{id}/spray-sessions */
    getSessionsByRecuperationId(recuperationId) {
        return this.#recuperationsEndpoint.getNested(recuperationId, "spray-sessions");
    }

    /** GET /hvof-systems/{id}/spray-sessions?from=&to= (ISO 8601, both optional), US24 */
    getSessionsByHvofSystemId(hvofSystemId, params = {}) {
        return this.http.get(`${hvofSystemsEndpointPath}/${hvofSystemId}/spray-sessions`, {params});
    }

    getSessionById(id) {
        return this.#sessionsEndpoint.getById(id);
    }

    /** POST /spray-sessions with {hvofSystemId, recuperationId, recipeNumber, timeZone} */
    createSession(resource) {
        return this.#sessionsEndpoint.create(resource);
    }

    /** PATCH /spray-sessions/{id} with {status: "completed"|"aborted", abortReason?} */
    patchSession(id, changes) {
        return this.#sessionsEndpoint.patch(id, changes);
    }

    getReadingsBySessionId(spraySessionId) {
        return this.#sessionsEndpoint.getNested(spraySessionId, "readings");
    }

    getReadingsBySessionIdAndBand(spraySessionId, band) {
        return this.#sessionsEndpoint.getNested(spraySessionId, "readings", {band});
    }

    /** GET /spray-sessions/{id}/deviations → {warning, shutdown, total} */
    getDeviationsBySessionId(spraySessionId) {
        return this.#sessionsEndpoint.getNested(spraySessionId, "deviations");
    }

    /** POST /spray-sessions/{id}/readings with an array of readings; the platform classifies the band. */
    createReadings(spraySessionId, resources) {
        return this.#sessionsEndpoint.createNested(spraySessionId, "readings", resources);
    }
}
