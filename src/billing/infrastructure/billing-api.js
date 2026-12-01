import {BaseApi} from "@/shared/infrastructure/base-api.js";
import {BaseEndpoint} from "@/shared/infrastructure/base-endpoint.js";

const plansEndpointPath = import.meta.env.VITE_PLANS_ENDPOINT_PATH;
const subscriptionsEndpointPath = import.meta.env.VITE_SUBSCRIPTIONS_ENDPOINT_PATH;

/**
 * API gateway of the Billing bounded context (EdgeWatch Platform).
 * The subscriptions collection is always the signed-in user's organization: the platform resolves it from the token.
 * @extends BaseApi
 */
export class BillingApi extends BaseApi {
    #plansEndpoint;
    #subscriptionsEndpoint;

    constructor() {
        super();
        this.#plansEndpoint = new BaseEndpoint(this, plansEndpointPath);
        this.#subscriptionsEndpoint = new BaseEndpoint(this, subscriptionsEndpointPath);
    }

    getPlans() {
        return this.#plansEndpoint.getAll();
    }

    /** GET /subscriptions: subscriptions of the signed-in user's organization, newest first. */
    getSubscriptions() {
        return this.#subscriptionsEndpoint.getAll();
    }

    /** POST /subscriptions with {planId}: one-year subscription; the previous active one is cancelled by the platform. */
    selectPlan(planId) {
        return this.#subscriptionsEndpoint.create({planId});
    }
}
